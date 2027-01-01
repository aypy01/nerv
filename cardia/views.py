from datetime import date
from pathlib import Path

import numpy as np
import tensorflow as tf
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.db import IntegrityError
from django.db.models import Count
from django.http import HttpResponseRedirect
from django.shortcuts import get_object_or_404, render
from django.urls import reverse
from django.conf import settings

from .models import Person, Prediction


MODEL_PATH = (
    Path(settings.BASE_DIR)
    / "cardia"
    / "models"
    / "heart_disease_model.tflite"
)

interpreter = tf.lite.Interpreter(model_path=str(MODEL_PATH))
interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

FEATURE_ORDER = [
    "Age", "RestingBP", "Cholesterol", "FastingBS",
    "MaxHR", "Oldpeak", "Sex_M",
    "ChestPainType_ATA", "ChestPainType_NAP", "ChestPainType_TA",
    "RestingECG_Normal", "RestingECG_ST",
    "ExerciseAngina_Y", "ST_Slope_Flat", "ST_Slope_Up",
]


def index(request):
    return render(request, "cardia/index.html")


def login_view(request):
    if request.method == "POST":
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("cardia:dashboard"))
        else:
            return render(request, "cardia/login.html", {
                "message": "Invalid username or password."
            })

    return render(request, "cardia/login.html")


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("cardia:login"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]

        if password != confirmation:
            return render(request, "cardia/register.html", {
                "message": "Passwords must match."
            })

        try:
            user = User.objects.create_user(username, email, password)
        except IntegrityError:
            return render(request, "cardia/register.html", {
                "message": "Username already taken."
            })

        login(request, user)
        return HttpResponseRedirect(reverse("cardia:dashboard"))

    return render(request, "cardia/register.html")


@login_required
def dashboard(request):
    people = Person.objects.filter(owner=request.user)

    self_person = people.filter(
        relationship="self"
    ).first()

    total_people = people.count()

    predictions = Prediction.objects.filter(
        person__owner=request.user
    )

    total_predictions = predictions.count()

    recent_predictions = predictions.select_related(
        "person"
    ).order_by("-created_at")[:5]

    return render(request, "cardia/dashboard.html", {
        "people": people,
        "self_person": self_person,
        "total_people": total_people,
        "total_predictions": total_predictions,
        "recent_predictions": recent_predictions,
    })


@login_required
def cardia(request, person_id):
    person = get_object_or_404(
        Person,
        id=person_id,
        owner=request.user
    )

    latest = person.predictions.order_by("-created_at").first()

    initial = {}

    if latest:
        initial = latest.inputs.copy()

    if person.date_of_birth:
        today = date.today()
        age = today.year - person.date_of_birth.year

        if (today.month, today.day) < (
            person.date_of_birth.month,
            person.date_of_birth.day
        ):
            age -= 1

        initial["Age"] = age

    context = {
        "person": person,
        "initial": initial,
        "prediction": None,
    }

    if request.method == "POST":
        try:
            sex = person.sex

            chest_pain = request.POST["ChestPainType"]
            resting_ecg = request.POST["RestingECG"]
            exercise_angina = request.POST["ExerciseAngina"]
            st_slope = request.POST["ST_Slope"]

            inputs = {
                "Age": int(request.POST["Age"]),
                "Sex": sex,
                "ChestPainType": chest_pain,
                "RestingBP": int(request.POST["RestingBP"]),
                "Cholesterol": int(request.POST["Cholesterol"]),
                "FastingBS": int(request.POST["FastingBS"]),
                "RestingECG": resting_ecg,
                "MaxHR": int(request.POST["MaxHR"]),
                "ExerciseAngina": exercise_angina,
                "Oldpeak": float(request.POST["Oldpeak"]),
                "ST_Slope": st_slope,
            }

            features = {
                "Age": inputs["Age"],
                "RestingBP": inputs["RestingBP"],
                "Cholesterol": inputs["Cholesterol"],
                "FastingBS": inputs["FastingBS"],
                "MaxHR": inputs["MaxHR"],
                "Oldpeak": inputs["Oldpeak"],
                "Sex_M": int(sex == "M"),
                "ChestPainType_ATA": int(chest_pain == "ATA"),
                "ChestPainType_NAP": int(chest_pain == "NAP"),
                "ChestPainType_TA": int(chest_pain == "TA"),
                "RestingECG_Normal": int(resting_ecg == "Normal"),
                "RestingECG_ST": int(resting_ecg == "ST"),
                "ExerciseAngina_Y": int(exercise_angina == "Y"),
                "ST_Slope_Flat": int(st_slope == "Flat"),
                "ST_Slope_Up": int(st_slope == "Up"),
            }

            input_data = np.array(
                [[features[name] for name in FEATURE_ORDER]],
                dtype=np.float32,
            )

            interpreter.set_tensor(
                input_details[0]["index"],
                input_data
            )

            interpreter.invoke()

            probability = float(
                interpreter.get_tensor(
                    output_details[0]["index"]
                ).flatten()[0]
            )

            prediction = int(probability >= 0.5)

            Prediction.objects.create(
                person=person,
                inputs=inputs,
                probability=round(probability * 100, 2),
                predicted_class=prediction,
                threshold=0.5,
                model_version="v1",
            )

            context.update({
                "probability": round(probability * 100, 2),
                "prediction": prediction,
                "initial": inputs,
            })

        except (ValueError, KeyError):
            context["message"] = (
                "Please provide valid values for all fields."
            )

    return render(request, "cardia/prediction.html", context)



@login_required
def add_person(request):
    is_self = request.GET.get("self") == "true"

    people = Person.objects.filter(owner=request.user)

    # Prevent duplicate personal profiles.
    if is_self and people.filter(relationship="self").exists():
        return HttpResponseRedirect(reverse("cardia:dashboard"))

    # Limit additional family profiles to three.
    if not is_self and people.exclude(relationship="self").count() >= 3:
        return render(request, "cardia/add.html", {
            "is_self": is_self,
            "limit_reached": True,
        })

    if request.method == "POST":
        relationship = "self" if is_self else request.POST["relationship"]

        Person.objects.create(
            owner=request.user,
            name=request.POST["name"],
            relationship=relationship,
            date_of_birth=request.POST.get("date_of_birth") or None,
            sex=request.POST["sex"],
        )

        return HttpResponseRedirect(reverse("cardia:dashboard"))

    return render(request, "cardia/add.html", {
        "is_self": is_self
    })


@login_required
def edit(request, person_id):
    person = get_object_or_404(
        Person,
        id=person_id,
        owner=request.user
    )

    if request.method == "POST":
        person.name = request.POST["name"]
        if person.relationship != "self":
            person.relationship = request.POST.get("relationship", person.relationship)
        person.date_of_birth = request.POST.get("date_of_birth") or None
        person.sex = request.POST["sex"]
        person.save()

        return HttpResponseRedirect(
            reverse("cardia:details", args=[person.id])
        )

    return render(request, "cardia/add.html", {
        "person": person,
        "is_self": person.relationship == "self",
    })


@login_required
def delete_person(request, person_id):
    person = get_object_or_404(
        Person,
        id=person_id,
        owner=request.user
    )

    if request.method == "POST":
        if person.relationship == "self":
            user = request.user
            logout(request)
            user.delete()
            return HttpResponseRedirect(reverse("cardia:index"))

        person.delete()
        return HttpResponseRedirect(reverse("cardia:dashboard"))

    return HttpResponseRedirect(reverse("cardia:dashboard"))


@login_required
def details(request, person_id):
    person = get_object_or_404(
        Person,
        id=person_id,
        owner=request.user
    )

    predictions = person.predictions.all().order_by("-created_at")

    return render(request, "cardia/details.html", {
        "person": person,
        "predictions": predictions,
        "is_self_profile": person.relationship == "self",
    })


@login_required
def history(request):
    people = Person.objects.filter(
        owner=request.user
    ).annotate(
        prediction_count=Count("predictions")
    ).order_by("created_at")

    recent_predictions = Prediction.objects.filter(
        person__owner=request.user
    ).select_related(
        "person"
    ).order_by("-created_at")[:10]

    return render(request, "cardia/history.html", {
        "people": people,
        "recent_predictions": recent_predictions,
    })

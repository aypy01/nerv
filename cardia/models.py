
from django.conf import settings
from django.db import models


class Person(models.Model):
    RELATIONSHIP_CHOICES = [
        ("self", "Myself 🜲"),
        ("parent", "Parent"),
        ("sibling", "Sibling"),
        ("spouse", "Spouse"),
        ("child", "Child"),
        ("other", "Other"),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="people",
    )
    name = models.CharField(max_length=100)
    relationship = models.CharField(
        max_length=10,
        choices=RELATIONSHIP_CHOICES,
        default="self",
    )
    date_of_birth = models.DateField(null=False, blank=False)
    sex = models.CharField(
        max_length=1,
        choices=[("M", "Male"), ("F", "Female")],
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_relationship_display()})"


class Prediction(models.Model):
    person = models.ForeignKey(
        Person,
        on_delete=models.CASCADE,
        related_name="predictions",
    )

    # Store the exact model inputs used for this prediction.
    inputs = models.JSONField()
    probability = models.FloatField()
    predicted_class = models.PositiveSmallIntegerField()
    threshold = models.FloatField(default=0.5)
    model_version = models.CharField(max_length=50, default="v1")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return (
            f"{self.person.name} - "
            f"{self.created_at:%Y-%m-%d %H:%M}"
        )

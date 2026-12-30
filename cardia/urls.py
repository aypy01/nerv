from django.urls import path
from . import views

app_name= "cardia"

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    path("dashboard/", views.dashboard, name="dashboard"),

    path("profile/add/", views.add_person, name="add_person"),
    path("profile/<int:person_id>/edit/", views.edit, name="edit_person"),
    path("profile/<int:person_id>/delete/", views.delete_person, name="delete_person"),
    path("profile/<int:person_id>/", views.details, name="details"),
    path("cardia/<int:person_id>/", views.cardia, name="prediction"),
    path("history/", views.history, name="history"),
]
 
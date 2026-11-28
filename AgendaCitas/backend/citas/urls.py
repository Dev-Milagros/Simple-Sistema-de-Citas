from django.urls import path
from . import views


urlpatterns = [
    path("csrf/", views.csrf_token, name="csrf_token"),
    path("login/", views.login_view, name="login"),
    path("me/", views.current_user, name="current_user"),
    path("logout/", views.logout_view, name="logout"),
    path("appointments/", views.appointments, name="appointments"),
    path(
        "appointments/<int:appointment_id>/",
        views.appointment_detail,
        name="appointment_detail",
    ),
]

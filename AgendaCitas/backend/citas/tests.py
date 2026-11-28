import json
from datetime import date, time

from django.contrib.auth import get_user_model
from django.test import TestCase

from .models import Appointment


class AppointmentApiTests(TestCase):
    def setUp(self):
        user_model = get_user_model()
        self.user = user_model.objects.create_user(
            username="agenda-user",
            password="test-password",
        )
        self.client.force_login(self.user)
        self.url = "/api/auth/appointments/"
        self.payload = {
            "date": "2026-11-27",
            "time": "09:00",
            "firstName": "Ana",
            "lastName": "Lopez",
            "age": "34",
            "phone": "5551234567",
            "place": "Consultorio",
            "registeredBy": "Recepcion",
        }

    def test_create_and_list_appointments(self):
        response = self.client.post(
            self.url,
            data=json.dumps(self.payload),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        created = response.json()
        self.assertEqual(created["firstName"], "Ana")
        self.assertEqual(created["date"], "2026-11-27")
        self.assertEqual(created["time"], "09:00")
        self.assertEqual(Appointment.objects.count(), 1)

        list_response = self.client.get(self.url)
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.json()), 1)

    def test_invalid_appointment_is_rejected(self):
        invalid_payload = {**self.payload, "age": "121"}
        response = self.client.post(
            self.url,
            data=json.dumps(invalid_payload),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Appointment.objects.count(), 0)

    def test_age_and_place_are_optional(self):
        optional_payload = {**self.payload, "age": "", "place": ""}
        response = self.client.post(
            self.url,
            data=json.dumps(optional_payload),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertIsNone(response.json()["age"])
        self.assertEqual(response.json()["place"], "")

    def test_time_must_be_on_the_hour(self):
        invalid_payload = {**self.payload, "time": "09:05"}
        response = self.client.post(
            self.url,
            data=json.dumps(invalid_payload),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Appointment.objects.count(), 0)

    def test_update_appointment(self):
        create_response = self.client.post(
            self.url,
            data=json.dumps(self.payload),
            content_type="application/json",
        )
        appointment_id = create_response.json()["id"]
        updated_payload = {**self.payload, "firstName": "Maria"}

        response = self.client.put(
            f"{self.url}{appointment_id}/",
            data=json.dumps(updated_payload),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["firstName"], "Maria")
        self.assertEqual(Appointment.objects.count(), 1)

    def test_appointments_are_private_to_the_authenticated_user(self):
        appointment = Appointment.objects.create(
            created_by=self.user,
            date=date(2026, 11, 27),
            time=time(9, 0),
            first_name="Ana",
            last_name="Lopez",
            age=34,
            phone="5551234567",
            place="Consultorio",
            registered_by="Recepcion",
        )
        other_user = get_user_model().objects.create_user(
            username="other-user",
            password="test-password",
        )
        self.client.force_login(other_user)

        response = self.client.get(self.url)
        update_response = self.client.put(
            f"{self.url}{appointment.id}/",
            data=json.dumps(self.payload),
            content_type="application/json",
        )

        self.assertEqual(response.json(), [])
        self.assertEqual(update_response.status_code, 404)

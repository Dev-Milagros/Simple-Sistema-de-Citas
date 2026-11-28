import json
from django.core.exceptions import ValidationError
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.views.decorators.http import (
    require_GET,
    require_http_methods,
    require_POST,
)
from .models import Appointment


def _parse_json_body(request):
    try:
        payload = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None

    return payload if isinstance(payload, dict) else None


def _clean_text(payload, key):
    value = payload.get(key)
    return value.strip() if isinstance(value, str) else ""


def _serialize_appointment(appointment):
    return {
        "id": appointment.id,
        "date": appointment.date.isoformat(),
        "time": appointment.time.strftime("%H:%M"),
        "firstName": appointment.first_name,
        "lastName": appointment.last_name,
        "age": appointment.age,
        "phone": appointment.phone,
        "place": appointment.place,
        "registeredBy": appointment.registered_by,
        "createdAt": appointment.created_at.isoformat(),
    }


def _save_appointment(appointment, status):
    try:
        appointment.full_clean()
    except ValidationError as error:
        return JsonResponse(
            {
                "detail": "Revisa los datos de la cita.",
                "errors": error.message_dict,
            },
            status=400,
        )

    appointment.save()
    return JsonResponse(_serialize_appointment(appointment), status=status)


@csrf_protect
@require_http_methods(["GET", "POST"])
def appointments(request):
    if not request.user.is_authenticated:
        return JsonResponse({"detail": "No has iniciado sesión."}, status=401)

    if request.method == "GET":
        results = Appointment.objects.filter(created_by=request.user)
        return JsonResponse(
            [_serialize_appointment(appointment) for appointment in results],
            safe=False,
        )

    payload = _parse_json_body(request)
    if payload is None:
        return JsonResponse(
            {"detail": "La solicitud no es válida."},
            status=400,
        )

    if not isinstance(payload.get("date"), str) or not isinstance(
        payload.get("time"), str
    ):
        return JsonResponse(
            {"detail": "La fecha y la hora son obligatorias."},
            status=400,
        )

    age = payload.get("age")
    if age in (None, ""):
        age = None
    elif isinstance(age, bool) or not isinstance(age, (int, str)):
        return JsonResponse(
            {"detail": "La edad debe ser un número válido."},
            status=400,
        )

    appointment = Appointment(
        created_by=request.user,
        date=payload["date"],
        time=payload["time"],
        first_name=_clean_text(payload, "firstName"),
        last_name=_clean_text(payload, "lastName"),
        age=age,
        phone=_clean_text(payload, "phone"),
        place=_clean_text(payload, "place"),
        registered_by=_clean_text(payload, "registeredBy"),
    )
    return _save_appointment(appointment, status=201)


@csrf_protect
@require_http_methods(["PUT"])
def appointment_detail(request, appointment_id):
    if not request.user.is_authenticated:
        return JsonResponse({"detail": "No has iniciado sesión."}, status=401)

    appointment = Appointment.objects.filter(
        pk=appointment_id,
        created_by=request.user,
    ).first()
    if appointment is None:
        return JsonResponse({"detail": "La cita no existe."}, status=404)

    payload = _parse_json_body(request)
    if payload is None:
        return JsonResponse(
            {"detail": "La solicitud no es válida."},
            status=400,
        )

    if not isinstance(payload.get("date"), str) or not isinstance(
        payload.get("time"), str
    ):
        return JsonResponse(
            {"detail": "La fecha y la hora son obligatorias."},
            status=400,
        )

    age = payload.get("age")
    if age in (None, ""):
        age = None
    elif isinstance(age, bool) or not isinstance(age, (int, str)):
        return JsonResponse(
            {"detail": "La edad debe ser un número válido."},
            status=400,
        )

    appointment.date = payload["date"]
    appointment.time = payload["time"]
    appointment.first_name = _clean_text(payload, "firstName")
    appointment.last_name = _clean_text(payload, "lastName")
    appointment.age = age
    appointment.phone = _clean_text(payload, "phone")
    appointment.place = _clean_text(payload, "place")
    appointment.registered_by = _clean_text(payload, "registeredBy")
    return _save_appointment(appointment, status=200)

@ensure_csrf_cookie
@require_GET
def csrf_token(request):
    return JsonResponse({"csrfToken": get_token(request)})

@csrf_protect
@require_POST
def login_view(request):
    data = _parse_json_body(request)
    if data is None:
        return JsonResponse(
            {"detail": "La solicitud no es válida."},
            status=400,
        )

    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return JsonResponse(
            {"detail": "Ingresa tu usuario y contraseña."},
            status=400,
        )

    user = authenticate(
        request,
        username=username,
        password=password,
    )

    if user is None:
        return JsonResponse(
            {"detail": "Usuario o contraseña incorrectos."},
            status=401,
        )

    if not user.is_active:
        return JsonResponse(
            {"detail": "Esta cuenta está desactivada."},
            status=403,
        )

    login(request, user)

    return JsonResponse({
        "message": "Inicio de sesión exitoso.",
        "user": {
            "id": user.id,
            "username": user.username,
            "firstName": user.first_name,
            "lastName": user.last_name,
        },
    })

@require_GET
def current_user(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"detail": "No has iniciado sesión."},
            status=401,
        )

    return JsonResponse({
        "id": request.user.id,
        "username": request.user.username,
        "firstName": request.user.first_name,
        "lastName": request.user.last_name,
    })


@csrf_protect
@require_POST
def logout_view(request):
    logout(request)
    return JsonResponse({"message": "Sesión cerrada correctamente."})


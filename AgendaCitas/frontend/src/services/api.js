const API_URL = "http://localhost:8000/api/auth";

export async function getCsrfToken() {
  const response = await fetch(`${API_URL}/csrf/`, {
    credentials: "include",
  });

  const data = await response.json();
  return data.csrfToken;
}

export async function login(username, password) {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Error al iniciar sesión");
  }

  return data;
}

export async function getCurrentUser() {
  const response = await fetch(`${API_URL}/me/`, {
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.detail || "No autenticado");
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function getAppointments() {
  const response = await fetch(`${API_URL}/appointments/`, {
    credentials: "include",
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "No se pudieron cargar las citas");
  }

  return data;
}

async function saveAppointment(url, method, appointment) {
  const csrfToken = await getCsrfToken();
  const response = await fetch(url, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(appointment),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "No se pudo guardar la cita");
  }

  return data;
}

export async function createAppointment(appointment) {
  return saveAppointment(`${API_URL}/appointments/`, "POST", appointment);
}

export async function updateAppointment(id, appointment) {
  return saveAppointment(
    `${API_URL}/appointments/${id}/`,
    "PUT",
    appointment,
  );
}

export async function logout() {
  const csrfToken = await getCsrfToken();

  const response = await fetch(`${API_URL}/logout/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Error al cerrar sesión");
  }

  return data;
}
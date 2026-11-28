
import { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SchedulePage from "./pages/SchedulePage";
import RecordsPage from "./pages/RecordsPage";
import {
  getAppointments,
  getCurrentUser,
  logout,
} from "./services/api";

let initialLogoutRequest;

function clearPreviousSession() {
  if (!initialLogoutRequest) {
    initialLogoutRequest = logout();
  }
  return initialLogoutRequest;
}

function ProtectedRoute() {
  const [status, setStatus] = useState("checking");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then(() => {
        if (active) setStatus("authenticated");
      })
      .catch((error) => {
        if (!active) return;

        if (error.status === 401) {
          setStatus("unauthenticated");
        } else {
          setErrorMessage(error.message);
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") return <p>Verificando sesión...</p>;
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }
  if (status === "error") {
    return <p role="alert">No se pudo verificar la sesión: {errorMessage}</p>;
  }

  return <Outlet />;
}

function AppointmentsRoute() {
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    getAppointments()
      .then((data) => {
        if (!active) return;
        setAppointments(data);
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(error.message);
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") return <p>Cargando citas...</p>;
  if (status === "error") {
    return <p role="alert">No se pudieron cargar las citas: {errorMessage}</p>;
  }

  return <Outlet context={{ appointments, setAppointments }} />;
}

export default function App() {
  const [startupStatus, setStartupStatus] = useState("checking");
  const [startupError, setStartupError] = useState("");

  useEffect(() => {
    let active = true;

    clearPreviousSession()
      .then(() => {
        if (active) setStartupStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        setStartupError(error.message);
        setStartupStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  if (startupStatus === "checking") return <p>Preparando inicio de sesión...</p>;
  if (startupStatus === "error") {
    return (
      <p role="alert">
        No se pudo preparar el inicio de sesión: {startupError}
      </p>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppointmentsRoute />}>
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/records" element={<RecordsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

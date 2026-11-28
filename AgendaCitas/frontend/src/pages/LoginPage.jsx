
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import ThemeToggle from "../components/ThemeToggle";
import { login } from "../services/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await login(username, contrasena);
      navigate("/schedule");
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    
    <main className="login-page">
      
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-theme-toggle">
        <ThemeToggle />
      </div>
        <div className="login-logo" aria-hidden="true">
          <span>+</span>
        </div>

        <div className="login-heading">
          <h1 id="login-title">Sistema de citas</h1>
          <p>Bienvenida, ingresa a tu cuenta</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="username">Nombre de usuario</label>

            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Ingresa tu nombre de usuario"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="contrasena">Contraseña</label>

            <div className="password-field">
              <input
                id="contrasena"
                name="contrasena"
                type={mostrarContrasena ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Ingresa tu contraseña"
                value={contrasena}
                onChange={(event) => setContrasena(event.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setMostrarContrasena((anterior) => !anterior)
                }
                aria-label={
                  mostrarContrasena
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                {mostrarContrasena ? "Ocultar" : "Ver"}
              </button>
            </div>
          </div>

          <button type="button" className="forgot-password">
            ¿Olvidaste tu contraseña?
          </button>

          <button type="submit" className="login-button">
            Iniciar sesión
          </button>
        </form>

        <p className="login-footer">
          Sistema de gestión de citas
        </p>
      </section>
    </main>
  );
}

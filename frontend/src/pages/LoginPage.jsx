import { useState } from "react";
import { Link, useNavigate } from "react-router";

import "../styles/auth.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Error al iniciar sesión"
        );
      }

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      navigate("/dashboard");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">

        <span className="auth-badge">
          BARBERSHOP MANAGER
        </span>

        <h1 className="auth-title">
          Bienvenido
        </h1>

        <p className="auth-description">
          Accede al panel administrativo de tu barbería.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="auth-group">
            <label className="auth-label">
              Correo electrónico
            </label>

            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="admin@barberia.com"
            />
          </div>

          <div className="auth-group">
            <label className="auth-label">
              Contraseña
            </label>

            <input
              className="auth-input"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="********"
            />
          </div>

          {error && (
            <div
              style={{
                color: "#dc2626",
                marginBottom: "1rem",
                fontWeight: "600"
              }}
            >
              {error}
            </div>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Validando..."
              : "Ingresar al panel"}
          </button>

        </form>

        <div className="auth-footer">
          ¿No tienes cuenta?{" "}
          <Link to="/register">
            Regístrate
          </Link>
        </div>

      </section>
    </main>
  );
}
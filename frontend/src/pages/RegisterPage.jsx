import { useState } from "react";
import { Link } from "react-router";

import "./RegisterPage.css";

const initialFormData = {
  barbershopName: "",
  nit: "",
  barbershopPhone: "",
  whatsapp: "",
  adminName: "",
  adminLastName: "",
  adminEmail: "",
  adminPhone: "",
  password: "",
  confirmPassword: ""
};

export default function RegisterPage() {
  const [formData, setFormData] = useState(initialFormData);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({ ...currentData, [name]: value }));

    if (error) {
      setError("");
    }
  }

  function validateForm() {
    if (!formData.barbershopName.trim()) {
      return "El nombre de la barbería es obligatorio.";
    }

    if (!formData.nit.trim()) {
      return "El NIT de la barbería es obligatorio.";
    }

    if (!formData.barbershopPhone.trim()) {
      return "El teléfono de la barbería es obligatorio.";
    }

    if (!formData.adminName.trim()) {
      return "El nombre del administrador es obligatorio.";
    }

    if (!formData.adminLastName.trim()) {
      return "El apellido del administrador es obligatorio.";
    }

    if (!formData.adminEmail.trim()) {
      return "El correo electrónico es obligatorio.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.adminEmail.trim())) {
      return "El correo electrónico no es válido.";
    }

    if (!formData.password) {
      return "La contraseña es obligatoria.";
    }

    if (formData.password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }

    if (!formData.confirmPassword) {
      return "Debes confirmar la contraseña.";
    }

    if (formData.password !== formData.confirmPassword) {
      return "Las contraseñas no coinciden.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    const payload = {
      barbershop: {
        nombre: formData.barbershopName,
        nit: formData.nit,
        telefono: formData.barbershopPhone,
        whatsapp: formData.whatsapp || null
      },
      admin: {
        nombre: formData.adminName,
        apellido: formData.adminLastName,
        email: formData.adminEmail,
        telefono: formData.adminPhone || null,
        password: formData.password
      }
    };

    try {
      // URL corregida al puerto 3000 donde corre tu backend actual
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error al registrar la barbería.");
      }

      console.log("¡Registro exitoso!", data);
      alert("¡Barbería y administrador registrados correctamente!");
      
      setFormData(initialFormData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      <section className="register-page__panel">
        <header className="register-page__header">
          <Link
            to="/"
            className="register-page__brand"
            aria-label="Volver al inicio de BarberShop SaaS"
          >
            <span
              className="register-page__brand-logo"
              aria-hidden="true"
            >
              B
            </span>

            <span className="register-page__brand-name">
              BarberShop
              <strong>SaaS</strong>
            </span>
          </Link>

          <span className="register-page__eyebrow">
            Crear cuenta
          </span>

          <h1>
            Registra tu barbería
          </h1>

          <p>
            Crea tu espacio en BarberShop y comienza
            a gestionar servicios, profesionales,
            horarios y reservas desde un solo lugar.
          </p>
        </header>

        <form
          className="register-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <fieldset className="register-form__section">
            <legend>
              Datos de la barbería
            </legend>

            <div className="register-form__grid">
              <div className="register-form__field register-form__field--full">
                <label htmlFor="barbershopName">
                  Nombre de la barbería
                </label>

                <input
                  id="barbershopName"
                  name="barbershopName"
                  type="text"
                  placeholder="Ej. Barbería Central"
                  autoComplete="organization"
                  value={formData.barbershopName}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field">
                <label htmlFor="nit">
                  NIT
                </label>

                <input
                  id="nit"
                  name="nit"
                  type="text"
                  placeholder="Ej. 900123456-7"
                  autoComplete="off"
                  value={formData.nit}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field">
                <label htmlFor="barbershopPhone">
                  Teléfono de la barbería
                </label>

                <input
                  id="barbershopPhone"
                  name="barbershopPhone"
                  type="tel"
                  placeholder="+57 300 000 0000"
                  autoComplete="tel"
                  value={formData.barbershopPhone}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field register-form__field--full">
                <label htmlFor="whatsapp">
                  WhatsApp
                </label>

                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  placeholder="+57 300 000 0000"
                  autoComplete="off"
                  value={formData.whatsapp}
                  onChange={handleChange}
                />

                <span className="register-form__help">
                  Opcional. Podrá utilizarse como canal
                  de contacto de la barbería.
                </span>
              </div>
            </div>
          </fieldset>

          <fieldset className="register-form__section">
            <legend>
              Datos del administrador
            </legend>

            <div className="register-form__grid">
              <div className="register-form__field">
                <label htmlFor="adminName">
                  Nombre
                </label>

                <input
                  id="adminName"
                  name="adminName"
                  type="text"
                  placeholder="Nombre"
                  autoComplete="given-name"
                  value={formData.adminName}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field">
                <label htmlFor="adminLastName">
                  Apellido
                </label>

                <input
                  id="adminLastName"
                  name="adminLastName"
                  type="text"
                  placeholder="Apellido"
                  autoComplete="family-name"
                  value={formData.adminLastName}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field register-form__field--full">
                <label htmlFor="adminEmail">
                  Correo electrónico
                </label>

                <input
                  id="adminEmail"
                  name="adminEmail"
                  type="email"
                  placeholder="admin@barberia.com"
                  autoComplete="email"
                  value={formData.adminEmail}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field register-form__field--full">
                <label htmlFor="adminPhone">
                  Teléfono del administrador
                </label>

                <input
                  id="adminPhone"
                  name="adminPhone"
                  type="tel"
                  placeholder="+57 300 000 0000"
                  autoComplete="tel"
                  value={formData.adminPhone}
                  onChange={handleChange}
                />
              </div>

              <div className="register-form__field">
                <label htmlFor="password">
                  Contraseña
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                />

                <span className="register-form__help">
                  Utiliza mínimo 8 caracteres.
                </span>
              </div>

              <div className="register-form__field">
                <label htmlFor="confirmPassword">
                  Confirmar contraseña
                </label>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Repite la contraseña"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>
          </fieldset>

          {error && (
            <div
              className="register-form__error"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="register-form__actions">
            <button
              type="submit"
              className="register-form__submit"
              disabled={loading}
            >
              {loading ? "Registrando..." : "Crear mi barbería"}
            </button>
          </div>
        </form>

        <div className="register-page__login">
          <span>
            ¿Ya tienes una cuenta?
          </span>

          <Link to="/login">
            Iniciar sesión
          </Link>
        </div>
      </section>
    </main>
  );
}
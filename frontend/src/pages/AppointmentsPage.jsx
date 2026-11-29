import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import "../styles/appointments.css";

const INITIAL_APPOINTMENTS = [
  {
    id: 1,
    client: "Juan Pérez",
    service: "Corte clásico",
    date: "18/11/2026",
    time: "10:00",
    status: "Confirmada"
  },
  {
    id: 2,
    client: "Carlos Ruiz",
    service: "Barba",
    date: "19/11/2026",
    time: "14:30",
    status: "Pendiente"
  },
  {
    id: 3,
    client: "Pedro Gómez",
    service: "Corte + Barba",
    date: "20/11/2026",
    time: "16:00",
    status: "Confirmada"
  }
];

function formatDateToDisplay(dateInput) {
  if (!dateInput) return "";
  if (dateInput.includes("/")) return dateInput;
  const [year, month, day] = dateInput.split("-");
  if (!year || !month || !day) return dateInput;
  return `${day}/${month}/${year}`;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    client: "",
    service: "",
    date: "",
    time: "09:00",
    status: "Confirmada"
  });

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  function resetForm() {
    setForm({
      client: "",
      service: "",
      date: "",
      time: "09:00",
      status: "Confirmada"
    });
  }

  function handleOpenNewAppointment() {
    resetForm();
    setShowModal(true);
  }

  function handleCreateAppointment(e) {
    e.preventDefault();

    if (!form.client.trim()) {
      showToast("El nombre del cliente es obligatorio", "error");
      return;
    }

    if (!form.service.trim()) {
      showToast("El servicio es obligatorio", "error");
      return;
    }

    if (!form.date.trim()) {
      showToast("La fecha es obligatoria", "error");
      return;
    }

    const newAppointment = {
      id: Date.now(),
      client: form.client.trim(),
      service: form.service.trim(),
      date: formatDateToDisplay(form.date.trim()),
      time: form.time || "09:00",
      status: form.status
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    setShowModal(false);
    resetForm();
    showToast("Reserva agendada en tiempo real");
  }

  return (
    <DashboardLayout>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      <div className="appointments-page">
        <div className="appointments-header">
          <div>
            <h1 className="appointments-title">
              Agenda
            </h1>

            <p className="appointments-description">
              Gestión de reservas de la barbería.
            </p>
          </div>

          <button
            type="button"
            className="appointments-button"
            onClick={handleOpenNewAppointment}
          >
            + Nueva reserva
          </button>
        </div>

        <div className="appointments-card">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.client}</td>

                  <td>{appointment.service}</td>

                  <td>
                    {appointment.date}
                    {appointment.time ? ` · ${appointment.time}` : ""}
                  </td>

                  <td>
                    <span
                      className={
                        appointment.status === "Confirmada"
                          ? "status-confirmed"
                          : "status-pending"
                      }
                    >
                      {appointment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal appointment-modal">
              <h2>📅 Nueva reserva</h2>

              <form onSubmit={handleCreateAppointment} className="modal-grid">
                <div className="field-group">
                  <label>Cliente *</label>
                  <input
                    type="text"
                    placeholder="Ej. Andrés Gómez"
                    value={form.client}
                    onChange={(e) =>
                      setForm({ ...form, client: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Servicio *</label>
                  <input
                    type="text"
                    placeholder="Ej. Corte + Barba"
                    value={form.service}
                    onChange={(e) =>
                      setForm({ ...form, service: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Fecha *</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Hora</label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </div>

                <div
                  style={{
                    gridColumn: "1 / -1",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    width: "100%"
                  }}
                >
                  <label
                    htmlFor="appointment-status-select"
                    style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#0f172a"
                    }}
                  >
                    Estado
                  </label>

                  <select
                    id="appointment-status-select"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    style={{
                      width: "100%",
                      height: "46px",
                      padding: "0 40px 0 14px",
                      borderRadius: "12px",
                      border: "1.5px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      color: "#0f172a",
                      fontSize: "14px",
                      fontWeight: "500",
                      cursor: "pointer",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 14px center",
                      backgroundSize: "16px",
                      boxSizing: "border-box"
                    }}
                  >
                    <option value="Confirmada">Confirmada</option>
                    <option value="Pendiente">Pendiente</option>
                  </select>
                </div>

                <div
                  className="modal-actions"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                  >
                    Cancelar
                  </button>

                  <button type="submit" className="btn-primary">
                    Guardar reserva
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
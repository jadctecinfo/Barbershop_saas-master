import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  getBarbers,
  createBarber,
  updateBarber,
  changeBarberStatus
} from "../services/barberService";

import { getBranches } from "../services/branchService";

import "../styles/CustomersPage.css";
import "../styles/ServicesPage.css";

export default function BarbersPage() {
  const [barbers, setBarbers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingBarber, setEditingBarber] = useState(null);

  const [form, setForm] = useState({
    nombre_profesional: "",
    branch_id: "",
    especialidad: "",
    foto_url: ""
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    try {
      setLoading(true);
      const [barbersRes, branchesRes] = await Promise.all([
        getBarbers(),
        getBranches()
      ]);

      const barbersList = Array.isArray(barbersRes)
        ? barbersRes
        : barbersRes?.data || [];

      const branchesList = Array.isArray(branchesRes)
        ? branchesRes
        : branchesRes?.data || [];

      setBarbers(barbersList);
      setBranches(branchesList.filter((b) => b.estado === "ACTIVO"));
    } catch (error) {
      console.error(error);
      showToast("Error cargando datos de barberos", "error");
    } finally {
      setLoading(false);
    }
  }

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  function resetForm() {
    const defaultBranchId = branches[0]?.id ? String(branches[0].id) : "";
    setForm({
      nombre_profesional: "",
      branch_id: defaultBranchId,
      especialidad: "",
      foto_url: ""
    });
    setEditingBarber(null);
    setIsEditing(false);
  }

  function handleNewBarber() {
    resetForm();
    setShowModal(true);
  }

  function handleEditBarber(barber) {
    setIsEditing(true);
    setEditingBarber(barber);

    setForm({
      nombre_profesional: barber.nombre_profesional || "",
      branch_id: barber.branch_id ? String(barber.branch_id) : "",
      especialidad: barber.especialidad || "",
      foto_url: barber.foto_url || ""
    });

    setShowModal(true);
  }

  async function handleSaveBarber() {
    try {
      if (!form.nombre_profesional.trim()) {
        showToast("El nombre profesional es obligatorio", "error");
        return;
      }

      if (!form.branch_id) {
        showToast("Selecciona una sucursal", "error");
        return;
      }

      const payload = {
        nombre_profesional: form.nombre_profesional.trim(),
        branch_id: Number(form.branch_id),
        especialidad: form.especialidad.trim() || null,
        foto_url: form.foto_url.trim() || null
      };

      if (!isEditing) {
        await createBarber(payload);
        showToast("Barbero creado correctamente");
      } else {
        await updateBarber(editingBarber.id, payload);
        showToast("Barbero actualizado correctamente");
      }

      await loadInitialData();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Error guardando barbero", "error");
    }
  }

  async function handleToggleStatus(barber) {
    const nuevoEstado =
      barber.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
    const accionTexto =
      nuevoEstado === "ACTIVO" ? "activar" : "desactivar";

    const confirmed = window.confirm(
      `¿Desea ${accionTexto} al barbero "${barber.nombre_profesional}"?`
    );

    if (!confirmed) return;

    try {
      await changeBarberStatus(barber.id, nuevoEstado);
      await loadInitialData();
      showToast(
        `Barbero ${
          nuevoEstado === "ACTIVO" ? "activado" : "desactivado"
        } correctamente`
      );
    } catch (error) {
      console.error(error);
      showToast(
        error.message || "Error cambiando estado del barbero",
        "error"
      );
    }
  }

  function getBranchLabel(branchId) {
    const found = branches.find((b) => Number(b.id) === Number(branchId));
    if (!found) return `Sucursal #${branchId}`;
    return found.ciudad ? `${found.nombre} (${found.ciudad})` : found.nombre;
  }

  const totalBarberos = barbers.length;
  const barberosActivos = barbers.filter(
    (b) => b.estado === "ACTIVO"
  ).length;
  const conEspecialidad = barbers.filter(
    (b) => b.especialidad && b.especialidad.trim()
  ).length;
  const sucursalesCubiertas = new Set(
    barbers.map((b) => b.branch_id).filter(Boolean)
  ).size;

  const filteredBarbers = barbers.filter((barber) => {
    const branchText = getBranchLabel(barber.branch_id);
    const text = `
      ${barber.id || ""}
      ${barber.nombre_profesional || ""}
      ${barber.especialidad || ""}
      ${branchText}
      ${barber.estado || ""}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  return (
    <DashboardLayout>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      <div className="customers-page services-page">
        <div className="customers-header">
          <div>
            <h1>💈 Gestión de Barberos</h1>
            <p>
              Administra el equipo de barberos, especialidades, sucursales y disponibilidad.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleNewBarber}
          >
            ➕ Nuevo Barbero
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card blue">
            <span>Total Barberos</span>
            <h2>{totalBarberos}</h2>
          </div>

          <div className="kpi-card green">
            <span>Barberos Activos</span>
            <h2>{barberosActivos}</h2>
          </div>

          <div className="kpi-card purple">
            <span>Con Especialidad</span>
            <h2>{conEspecialidad}</h2>
          </div>

          <div className="kpi-card orange">
            <span>Sucursales Cubiertas</span>
            <h2>{sucursalesCubiertas}</h2>
          </div>
        </div>

        <div className="table-card">
          <div className="table-toolbar">
            <input
              type="text"
              placeholder="🔍 Buscar barbero por nombre, especialidad, sucursal o estado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <table className="customers-table">
            <thead>
              <tr>
                <th>Barbero</th>
                <th>Especialidad</th>
                <th>Sucursal</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Cargando barberos...</td>
                </tr>
              ) : filteredBarbers.length === 0 ? (
                <tr>
                  <td colSpan="5">No hay barberos registrados</td>
                </tr>
              ) : (
                filteredBarbers.map((barber) => {
                  const isActivo = barber.estado === "ACTIVO";

                  return (
                    <tr
                      key={barber.id}
                      className={!isActivo ? "row-inactive" : ""}
                    >
                      <td>
                        <div className="client-cell">
                          {barber.foto_url ? (
                            <img
                              src={barber.foto_url}
                              alt={barber.nombre_profesional}
                              className="avatar"
                            />
                          ) : (
                            <div className="avatar service-avatar">
                              {barber.nombre_profesional
                                ?.charAt(0)
                                ?.toUpperCase() || "B"}
                            </div>
                          )}

                          <div>
                            <strong>{barber.nombre_profesional}</strong>
                            <div className="subtitle">
                              Cuenta usuario #{barber.user_id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="duration-pill">
                          {barber.especialidad || "General"}
                        </span>
                      </td>

                      <td>
                        <strong>{getBranchLabel(barber.branch_id)}</strong>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            isActivo ? "active" : "inactive"
                          }`}
                        >
                          {barber.estado}
                        </span>
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            title="Editar barbero"
                            onClick={() => handleEditBarber(barber)}
                          >
                            ✏️
                          </button>

                          <button
                            className={
                              isActivo
                                ? "status-btn deactivate"
                                : "status-btn activate"
                            }
                            title={
                              isActivo
                                ? "Desactivar barbero"
                                : "Activar barbero"
                            }
                            onClick={() => handleToggleStatus(barber)}
                          >
                            {isActivo ? "🚫" : "✅"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal barber-modal">
              <h2>
                {isEditing
                  ? "✏️ Editar Barbero"
                  : "💈 Nuevo Barbero"}
              </h2>

              <div className="modal-grid">
                <div className="field-group">
                  <label>Nombre profesional *</label>
                  <input
                    placeholder="Ej. Andrés Barbero"
                    value={form.nombre_profesional}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nombre_profesional: e.target.value
                      })
                    }
                  />
                  <small>Nombre visible para clientes y agenda.</small>
                </div>

                <div className="field-group">
                  <label>Sucursal asignada *</label>
                  <select
                    className="styled-select"
                    value={form.branch_id}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        branch_id: e.target.value
                      })
                    }
                  >
                    <option value="">Selecciona una sucursal...</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.nombre}
                        {branch.ciudad ? ` — ${branch.ciudad}` : ""}
                      </option>
                    ))}
                  </select>
                  <small>Sede donde atenderá el barbero.</small>
                </div>

                <div className="field-group">
                  <label>Especialidad</label>
                  <input
                    placeholder="Ej. Fade, Barba, Clásico"
                    value={form.especialidad}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        especialidad: e.target.value
                      })
                    }
                  />
                  <small>Opcional. Ayuda a destacar su estilo.</small>
                </div>

                <div className="field-group">
                  <label>URL de foto de perfil</label>
                  <input
                    placeholder="https://..."
                    value={form.foto_url}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        foto_url: e.target.value
                      })
                    }
                  />
                  <small>
                    Opcional. Si se deja vacío, se usa su inicial.
                  </small>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </button>

                <button
                  className="btn-primary"
                  onClick={handleSaveBarber}
                >
                  {isEditing
                    ? "Actualizar Barbero"
                    : "Guardar Barbero"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
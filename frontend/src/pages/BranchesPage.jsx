import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  getBranches,
  createBranch,
  updateBranch,
  changeBranchStatus
} from "../services/branchService";

import "../styles/CustomersPage.css";
import "../styles/ServicesPage.css";

export default function BranchesPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    direccion: "",
    ciudad: "",
    telefono: ""
  });

  useEffect(() => {
    loadBranches();
  }, []);

  async function loadBranches() {
    try {
      const response = await getBranches();
      const list = Array.isArray(response)
        ? response
        : response?.data || [];
      setBranches(list);
    } catch (error) {
      console.error(error);
      showToast("Error cargando sucursales", "error");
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
    setForm({
      nombre: "",
      direccion: "",
      ciudad: "",
      telefono: ""
    });
    setEditingBranch(null);
    setIsEditing(false);
  }

  function handleNewBranch() {
    resetForm();
    setShowModal(true);
  }

  function handleEditBranch(branch) {
    setIsEditing(true);
    setEditingBranch(branch);

    setForm({
      nombre: branch.nombre || "",
      direccion: branch.direccion || "",
      ciudad: branch.ciudad || "",
      telefono: branch.telefono || ""
    });

    setShowModal(true);
  }

  async function handleSaveBranch() {
    try {
      if (
        !form.nombre.trim() ||
        !form.direccion.trim() ||
        !form.ciudad.trim()
      ) {
        showToast("Nombre, dirección y ciudad son obligatorios", "error");
        return;
      }

      const payload = {
        nombre: form.nombre.trim(),
        direccion: form.direccion.trim(),
        ciudad: form.ciudad.trim(),
        telefono: form.telefono.trim() || null
      };

      if (isEditing) {
        await updateBranch(editingBranch.id, payload);
        showToast("Sucursal actualizada correctamente");
      } else {
        await createBranch(payload);
        showToast("Sucursal creada correctamente");
      }

      await loadBranches();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(
        error.message || "Error procesando sucursal",
        "error"
      );
    }
  }

  async function handleToggleStatus(branch) {
    const nuevoEstado =
      branch.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
    const accionTexto =
      nuevoEstado === "ACTIVO" ? "activar" : "desactivar";

    const confirmed = window.confirm(
      `¿Desea ${accionTexto} la sucursal "${branch.nombre}"?`
    );

    if (!confirmed) return;

    try {
      await changeBranchStatus(branch.id, nuevoEstado);
      await loadBranches();
      showToast(
        `Sucursal ${
          nuevoEstado === "ACTIVO" ? "activada" : "desactivada"
        } correctamente`
      );
    } catch (error) {
      console.error(error);
      showToast(
        error.message || "Error cambiando estado de la sucursal",
        "error"
      );
    }
  }

  // KPIs
  const totalSucursales = branches.length;
  const sucursalesActivas = branches.filter(
    (b) => b.estado === "ACTIVO"
  ).length;
  const ciudadesCubiertas = new Set(
    branches.map((b) => b.ciudad?.trim().toLowerCase()).filter(Boolean)
  ).size;
  const conTelefono = branches.filter(
    (b) => b.telefono && b.telefono.trim()
  ).length;

  const filteredBranches = branches.filter((branch) => {
    const text = `
      ${branch.id || ""}
      ${branch.nombre || ""}
      ${branch.direccion || ""}
      ${branch.ciudad || ""}
      ${branch.telefono || ""}
      ${branch.estado || ""}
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
            <h1>🏢 Gestión de Sucursales</h1>
            <p>
              Administra las sedes o puntos de atención de tu barbería.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleNewBranch}
          >
            ➕ Nueva Sucursal
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card blue">
            <span>Total Sucursales</span>
            <h2>{totalSucursales}</h2>
          </div>

          <div className="kpi-card green">
            <span>Sucursales Activas</span>
            <h2>{sucursalesActivas}</h2>
          </div>

          <div className="kpi-card purple">
            <span>Ciudades Cubiertas</span>
            <h2>{ciudadesCubiertas}</h2>
          </div>

          <div className="kpi-card orange">
            <span>Con Teléfono</span>
            <h2>{conTelefono}</h2>
          </div>
        </div>

        <div className="table-card">
          <div className="table-toolbar">
            <input
              type="text"
              placeholder="🔍 Buscar sucursal por ID, nombre, dirección, ciudad, teléfono o estado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <table className="customers-table">
            <thead>
              <tr>
                <th>Sucursal</th>
                <th>Dirección y Ciudad</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Cargando sucursales...</td>
                </tr>
              ) : filteredBranches.length === 0 ? (
                <tr>
                  <td colSpan="5">No hay sucursales registradas</td>
                </tr>
              ) : (
                filteredBranches.map((branch) => {
                  const isActivo = branch.estado === "ACTIVO";

                  return (
                    <tr
                      key={branch.id}
                      className={!isActivo ? "row-inactive" : ""}
                    >
                      <td>
                        <div className="client-cell">
                          <div className="avatar service-avatar">
                            🏢
                          </div>

                          <div>
                            <strong>{branch.nombre}</strong>
                            <div className="subtitle">
                              ID Sucursal: #{branch.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div>
                          <strong>{branch.direccion || "Sin dirección"}</strong>
                          <div className="subtitle">
                            {branch.ciudad || "Sin ciudad"}
                          </div>
                        </div>
                      </td>

                      <td>
                        <strong className="price-text">
                          {branch.telefono || "-"}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            isActivo ? "active" : "inactive"
                          }`}
                        >
                          {branch.estado}
                        </span>
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            title="Editar sucursal"
                            onClick={() =>
                              handleEditBranch(branch)
                            }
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
                                ? "Desactivar sucursal"
                                : "Activar sucursal"
                            }
                            onClick={() =>
                              handleToggleStatus(branch)
                            }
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
            <div className="modal">
              <h2>
                {isEditing
                  ? "✏️ Editar Sucursal"
                  : "🏢 Nueva Sucursal"}
              </h2>

              <div className="modal-grid">
                <input
                  placeholder="Nombre de la sucursal (ej. Barbería Premium)"
                  value={form.nombre}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      nombre: e.target.value
                    })
                  }
                />

                <input
                  placeholder="Dirección (ej. Calle 10 # 5-20)"
                  value={form.direccion}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      direccion: e.target.value
                    })
                  }
                />

                <input
                  placeholder="Ciudad (ej. Bogotá)"
                  value={form.ciudad}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      ciudad: e.target.value
                    })
                  }
                />

                <input
                  placeholder="Teléfono (ej. 3005712313)"
                  value={form.telefono}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      telefono: e.target.value
                    })
                  }
                />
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
                  onClick={handleSaveBranch}
                >
                  {isEditing
                    ? "Actualizar Sucursal"
                    : "Guardar Sucursal"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
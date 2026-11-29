import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  getServices,
  createService,
  updateService,
  changeServiceStatus
} from "../services/serviceService";

import "../styles/CustomersPage.css";
import "../styles/ServicesPage.css";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    duracion_minutos: "",
    precio: ""
  });

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      const response = await getServices();
      const list = Array.isArray(response)
        ? response
        : response?.data || [];
      setServices(list);
    } catch (error) {
      console.error(error);
      showToast("Error cargando servicios", "error");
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
      descripcion: "",
      duracion_minutos: "",
      precio: ""
    });
    setEditingService(null);
    setIsEditing(false);
  }

  function handleNewService() {
    resetForm();
    setShowModal(true);
  }

  function handleEditService(service) {
    setIsEditing(true);
    setEditingService(service);

    setForm({
      nombre: service.nombre || "",
      descripcion: service.descripcion || "",
      duracion_minutos: service.duracion_minutos ?? "",
      precio: service.precio ?? ""
    });

    setShowModal(true);
  }

  async function handleSaveService() {
    try {
      const duracion = Number(form.duracion_minutos);
      const precio = Number(form.precio);

      if (!form.nombre.trim()) {
        showToast("El nombre del servicio es obligatorio", "error");
        return;
      }

      if (!duracion || duracion <= 0) {
        showToast("La duración debe ser mayor a 0 minutos", "error");
        return;
      }

      if (Number.isNaN(precio) || precio < 0) {
        showToast("Ingresa un precio válido", "error");
        return;
      }

      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        duracion_minutos: duracion,
        precio: precio
      };

      if (isEditing) {
        await updateService(editingService.id, payload);
        showToast("Servicio actualizado correctamente");
      } else {
        await createService(payload);
        showToast("Servicio creado correctamente");
      }

      await loadServices();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(
        error.message || "Error procesando servicio",
        "error"
      );
    }
  }

  async function handleToggleStatus(service) {
    const nuevoEstado =
      service.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
    const accionTexto =
      nuevoEstado === "ACTIVO" ? "activar" : "desactivar";

    const confirmed = window.confirm(
      `¿Desea ${accionTexto} el servicio "${service.nombre}"?`
    );

    if (!confirmed) return;

    try {
      await changeServiceStatus(service.id, nuevoEstado);
      await loadServices();
      showToast(
        `Servicio ${
          nuevoEstado === "ACTIVO" ? "activado" : "desactivado"
        } correctamente`
      );
    } catch (error) {
      console.error(error);
      showToast(
        error.message || "Error cambiando estado del servicio",
        "error"
      );
    }
  }

  function formatCurrency(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(num);
  }

  // KPIs
  const totalServicios = services.length;
  const serviciosActivos = services.filter(
    (s) => s.estado === "ACTIVO"
  ).length;

  const duracionPromedio =
    totalServicios > 0
      ? Math.round(
          services.reduce(
            (acc, s) => acc + (Number(s.duracion_minutos) || 0),
            0
          ) / totalServicios
        )
      : 0;

  const precioPromedio =
    totalServicios > 0
      ? services.reduce(
          (acc, s) => acc + (Number(s.precio) || 0),
          0
        ) / totalServicios
      : 0;

  const filteredServices = services.filter((service) => {
    const text = `
      ${service.nombre || ""}
      ${service.descripcion || ""}
      ${service.estado || ""}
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
            <h1>✂️ Gestión de Servicios</h1>
            <p>
              Configura el catálogo de servicios, tiempos y tarifas de tu barbería.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleNewService}
          >
            ➕ Nuevo Servicio
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card blue">
            <span>Total Servicios</span>
            <h2>{totalServicios}</h2>
          </div>

          <div className="kpi-card green">
            <span>Servicios Activos</span>
            <h2>{serviciosActivos}</h2>
          </div>

          <div className="kpi-card purple">
            <span>Duración Promedio</span>
            <h2>{duracionPromedio} min</h2>
          </div>

          <div className="kpi-card orange">
            <span>Precio Promedio</span>
            <h2>{formatCurrency(precioPromedio)}</h2>
          </div>
        </div>

        <div className="table-card">
          <div className="table-toolbar">
            <input
              type="text"
              placeholder="🔍 Buscar servicio por nombre, descripción o estado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <table className="customers-table">
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Duración</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Cargando servicios...</td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="5">No hay servicios registrados</td>
                </tr>
              ) : (
                filteredServices.map((service) => {
                  const isActivo = service.estado === "ACTIVO";

                  return (
                    <tr
                      key={service.id}
                      className={!isActivo ? "row-inactive" : ""}
                    >
                      <td>
                        <div className="client-cell">
                          <div className="avatar service-avatar">
                            ✂️
                          </div>

                          <div>
                            <strong>{service.nombre}</strong>
                            <div className="subtitle">
                              {service.descripcion ||
                                "Sin descripción"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="duration-pill">
                          ⏱️ {service.duracion_minutos} min
                        </span>
                      </td>

                      <td>
                        <strong className="price-text">
                          {formatCurrency(service.precio)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            isActivo ? "active" : "inactive"
                          }`}
                        >
                          {service.estado}
                        </span>
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            title="Editar servicio"
                            onClick={() =>
                              handleEditService(service)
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
                                ? "Desactivar servicio"
                                : "Activar servicio"
                            }
                            onClick={() =>
                              handleToggleStatus(service)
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
                  ? "✏️ Editar Servicio"
                  : "✂️ Nuevo Servicio"}
              </h2>

              <div className="modal-grid">
                <input
                  placeholder="Nombre del servicio (ej. Corte Clásico)"
                  value={form.nombre}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      nombre: e.target.value
                    })
                  }
                />

                <input
                  type="number"
                  min="1"
                  placeholder="Duración en minutos (ej. 30)"
                  value={form.duracion_minutos}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duracion_minutos: e.target.value
                    })
                  }
                />

                <input
                  type="number"
                  min="0"
                  step="500"
                  placeholder="Precio (ej. 25000)"
                  value={form.precio}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      precio: e.target.value
                    })
                  }
                />
              </div>

              <textarea
                placeholder="Descripción del servicio (opcional)"
                value={form.descripcion}
                onChange={(e) =>
                  setForm({
                    ...form,
                    descripcion: e.target.value
                  })
                }
              />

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
                  onClick={handleSaveService}
                >
                  {isEditing
                    ? "Actualizar Servicio"
                    : "Guardar Servicio"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
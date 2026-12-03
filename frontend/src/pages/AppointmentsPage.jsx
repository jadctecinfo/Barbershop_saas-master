import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import apiClient from "../api/apiClient";
import "../styles/appointments.css";

function unwrapList(res, keys = []) {
  if (!res) return [];
  if (Array.isArray(res)) return res;

  for (const key of keys) {
    if (Array.isArray(res[key])) return res[key];
    if (Array.isArray(res.data?.[key])) return res.data[key];
  }

  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.data)) return res.data.data;
  return [];
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function formatLocalDate(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(dateObj.getDate()).padStart(2, "0")}`;
}

function getDatesAroundToday(daysBack = 30, daysForward = 15) {
  const dates = [];
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let offset = -daysBack; offset <= daysForward; offset += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    dates.push(formatLocalDate(d));
  }
  return dates;
}

function formatDateToDisplay(dateInput) {
  if (!dateInput) return "";
  const str = String(dateInput).slice(0, 10);
  if (str.includes("/")) return str;
  const [year, month, day] = str.split("-");
  if (!year || !month || !day) return str;
  return `${day}/${month}/${year}`;
}

function extractEntityName(entity, fallback = "") {
  if (!entity) return fallback;
  return (
    entity.nombre ||
    entity.name ||
    entity.full_name ||
    entity.nombre_completo ||
    entity.usuario?.nombre ||
    entity.user?.name ||
    entity.alias ||
    fallback
  );
}

async function fetchTenantList(tenantId, resource, keys = []) {
  if (tenantId) {
    try {
      const res = await apiClient.get(`/tenants/${tenantId}/${resource}`, true);
      const list = unwrapList(res, keys);
      if (list.length > 0 || Array.isArray(res)) return list;
    } catch {
      // Intenta ruta alternativa si aplica
    }
  }
  const fallbackRes = await apiClient.get(`/${resource}`, true);
  return unwrapList(fallbackRes, keys);
}

function normalizeAppointment(item, index, maps) {
  const { barberMap, serviceMap, clientMap } = maps;

  const barberId = Number(item.barber_id ?? item.barbero_id);
  const serviceId = Number(item.service_id ?? item.servicio_id);
  const clientId = Number(item.client_id ?? item.cliente_id);

  const rawDate =
    item.fecha ||
    item.date ||
    item.fecha_cita ||
    item.appointment_date ||
    item.created_at ||
    "";

  const rawTime =
    item.hora_inicio ||
    item.hora ||
    item.time ||
    item.hora_cita ||
    item.appointment_time ||
    "";

  const rawStatus = String(item.estado || item.status || "CONFIRMADA");
  const isConfirmed =
    rawStatus.toUpperCase().includes("CONFIRM") ||
    rawStatus.toUpperCase().includes("COMPLET");

  const clientName =
    item.cliente_nombre ||
    item.cliente ||
    item.client_name ||
    item.client ||
    clientMap.get(clientId) ||
    "Cliente";

  const serviceName =
    item.servicio_nombre ||
    item.servicio ||
    item.service_name ||
    item.service ||
    serviceMap.get(serviceId) ||
    "Servicio";

  const barberName =
    item.barbero_nombre ||
    item.barbero ||
    item.barber_name ||
    item.barber ||
    barberMap.get(barberId) ||
    "";

  return {
    id: item.id ?? item.cita_id ?? `apt-${index}`,
    client: clientName,
    service: serviceName,
    barber: barberName,
    date: formatDateToDisplay(rawDate),
    time: rawTime ? String(rawTime).slice(0, 5) : "",
    status: isConfirmed ? "Confirmada" : rawStatus || "Pendiente"
  };
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    branch_id: "",
    barber_id: "",
    service_id: "",
    cliente_nombre: "",
    cliente_telefono: "",
    cliente_email: "",
    fecha: "",
    hora_inicio: "09:00",
    notas: "",
    status: "CONFIRMADA"
  });

  useEffect(() => {
    loadAppointmentsAndCatalogs();
  }, []);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  async function loadAppointmentsAndCatalogs() {
    try {
      setLoading(true);
      const user = getStoredUser();
      const tenantId = user?.tenant_id;

      const [branchesRes, barbersRes, servicesRes, clientsRes] =
        await Promise.allSettled([
          fetchTenantList(tenantId, "branches", ["branches", "sucursales"]),
          fetchTenantList(tenantId, "barbers", ["barbers", "barberos"]),
          fetchTenantList(tenantId, "services", ["services", "servicios"]),
          fetchTenantList(tenantId, "clients", ["clients", "clientes"])
        ]);

      const branchesList =
        branchesRes.status === "fulfilled" ? branchesRes.value : [];
      const barbersList =
        barbersRes.status === "fulfilled" ? barbersRes.value : [];
      const servicesList =
        servicesRes.status === "fulfilled" ? servicesRes.value : [];
      const clientsList =
        clientsRes.status === "fulfilled" ? clientsRes.value : [];

      setBranches(branchesList);
      setBarbers(barbersList);
      setServices(servicesList);

      const barberMap = new Map();
      barbersList.forEach((b, idx) => {
        const id = Number(b.id ?? b.barber_id ?? b.barbero_id);
        if (Number.isInteger(id) && id > 0) {
          barberMap.set(id, extractEntityName(b, `Barbero #${idx + 1}`));
        }
      });

      const serviceMap = new Map();
      servicesList.forEach((s) => {
        const id = Number(s.id ?? s.service_id ?? s.servicio_id);
        if (Number.isInteger(id) && id > 0) {
          serviceMap.set(id, extractEntityName(s, "Servicio"));
        }
      });

      const clientMap = new Map();
      clientsList.forEach((c) => {
        const id = Number(c.id ?? c.client_id ?? c.cliente_id);
        if (Number.isInteger(id) && id > 0) {
          clientMap.set(id, extractEntityName(c, "Cliente"));
        }
      });

      const barberIds = Array.from(barberMap.keys());
      const dates = getDatesAroundToday(30, 15);

      const requests = [];
      for (const barberId of barberIds) {
        for (const fecha of dates) {
          requests.push(
            apiClient
              .get(
                `/tenants/${tenantId}/appointments?barber_id=${barberId}&fecha=${fecha}`,
                true
              )
              .then((res) => unwrapList(res, ["appointments", "citas"]))
              .catch(() => [])
          );
        }
      }

      const results = await Promise.all(requests);
      const seen = new Set();
      const merged = [];

      results.flat().forEach((apt, index) => {
        const key =
          apt.id ??
          apt.cita_id ??
          `${apt.barber_id}-${apt.fecha}-${apt.hora_inicio}-${index}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(
            normalizeAppointment(apt, index, {
              barberMap,
              serviceMap,
              clientMap
            })
          );
        }
      });

      setAppointments(merged);
    } catch (error) {
      console.error("Error cargando reservas:", error);
      showToast("No se pudieron cargar las reservas", "error");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    const defaultBranchId =
      branches[0]?.id ?? branches[0]?.branch_id ?? "";
    const defaultBarberId =
      barbers[0]?.id ?? barbers[0]?.barber_id ?? "";
    const defaultServiceId =
      services[0]?.id ?? services[0]?.service_id ?? "";

    setForm({
      branch_id: defaultBranchId ? String(defaultBranchId) : "",
      barber_id: defaultBarberId ? String(defaultBarberId) : "",
      service_id: defaultServiceId ? String(defaultServiceId) : "",
      cliente_nombre: "",
      cliente_telefono: "",
      cliente_email: "",
      fecha: formatLocalDate(new Date()),
      hora_inicio: "09:00",
      notas: "",
      status: "CONFIRMADA"
    });
  }

  function handleOpenNewAppointment() {
    resetForm();
    setShowModal(true);
  }

  async function handleCreateAppointment(e) {
    e.preventDefault();

    const branchId = Number(form.branch_id);
    const barberId = Number(form.barber_id);
    const serviceId = Number(form.service_id);

    if (!branchId || !barberId || !serviceId) {
      showToast("Sucursal, barbero y servicio son obligatorios", "error");
      return;
    }

    if (!form.cliente_nombre.trim()) {
      showToast("El nombre del cliente es obligatorio", "error");
      return;
    }

    if (!form.cliente_telefono.trim()) {
      showToast("El teléfono del cliente es obligatorio", "error");
      return;
    }

    if (!form.fecha.trim()) {
      showToast("La fecha es obligatoria", "error");
      return;
    }

    const user = getStoredUser();
    const tenantId = user?.tenant_id;

    if (!tenantId) {
      showToast("No se encontró el tenant activo", "error");
      return;
    }

    const payload = {
      branch_id: branchId,
      barber_id: barberId,
      service_id: serviceId,
      cliente_nombre: form.cliente_nombre.trim(),
      cliente_telefono: form.cliente_telefono.trim(),
      cliente_email: form.cliente_email.trim() || null,
      fecha: form.fecha.trim(),
      hora_inicio:
        form.hora_inicio.length === 5
          ? `${form.hora_inicio}:00`
          : form.hora_inicio || "09:00:00",
      notas: form.notas.trim() || null
    };

    try {
      setSaving(true);
      await apiClient.post(
        `/tenants/${tenantId}/appointments`,
        payload,
        true
      );
      setShowModal(false);
      resetForm();
      showToast("Reserva creada en base de datos");
      await loadAppointmentsAndCatalogs();
    } catch (error) {
      console.error("Error creando reserva:", error);
      showToast(
        error?.message || "No fue posible guardar la reserva",
        "error"
      );
    } finally {
      setSaving(false);
    }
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
              {loading ? (
                <tr>
                  <td colSpan="4">Cargando reservas...</td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan="4">No hay reservas registradas.</td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.client}</td>

                    <td>
                      {appointment.service}
                      {appointment.barber ? ` · ${appointment.barber}` : ""}
                    </td>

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
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal appointment-modal">
              <h2>📅 Nueva reserva</h2>

              <form onSubmit={handleCreateAppointment} className="modal-grid">
                <div className="field-group">
                  <label>Sucursal *</label>
                  <select
                    value={form.branch_id}
                    onChange={(e) =>
                      setForm({ ...form, branch_id: e.target.value })
                    }
                  >
                    <option value="">Selecciona sucursal</option>
                    {branches.map((br, idx) => {
                      const id = br.id ?? br.branch_id ?? idx + 1;
                      return (
                        <option key={id} value={String(id)}>
                          {extractEntityName(br, `Sucursal #${idx + 1}`)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="field-group">
                  <label>Barbero *</label>
                  <select
                    value={form.barber_id}
                    onChange={(e) =>
                      setForm({ ...form, barber_id: e.target.value })
                    }
                  >
                    <option value="">Selecciona barbero</option>
                    {barbers.map((b, idx) => {
                      const id = b.id ?? b.barber_id ?? idx + 1;
                      return (
                        <option key={id} value={String(id)}>
                          {extractEntityName(b, `Barbero #${idx + 1}`)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="field-group">
                  <label>Servicio *</label>
                  <select
                    value={form.service_id}
                    onChange={(e) =>
                      setForm({ ...form, service_id: e.target.value })
                    }
                  >
                    <option value="">Selecciona servicio</option>
                    {services.map((s, idx) => {
                      const id = s.id ?? s.service_id ?? idx + 1;
                      return (
                        <option key={id} value={String(id)}>
                          {extractEntityName(s, `Servicio #${idx + 1}`)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="field-group">
                  <label>Cliente *</label>
                  <input
                    type="text"
                    placeholder="Ej. Andrés Gómez"
                    value={form.cliente_nombre}
                    onChange={(e) =>
                      setForm({ ...form, cliente_nombre: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Teléfono *</label>
                  <input
                    type="text"
                    placeholder="Ej. 3001234567"
                    value={form.cliente_telefono}
                    onChange={(e) =>
                      setForm({ ...form, cliente_telefono: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Correo (opcional)</label>
                  <input
                    type="email"
                    placeholder="cliente@correo.com"
                    value={form.cliente_email}
                    onChange={(e) =>
                      setForm({ ...form, cliente_email: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Fecha *</label>
                  <input
                    type="date"
                    value={form.fecha}
                    onChange={(e) =>
                      setForm({ ...form, fecha: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label>Hora inicio *</label>
                  <input
                    type="time"
                    value={form.hora_inicio}
                    onChange={(e) =>
                      setForm({ ...form, hora_inicio: e.target.value })
                    }
                  />
                </div>

                <div
                  className="field-group"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <label>Notas (opcional)</label>
                  <input
                    type="text"
                    placeholder="Observaciones de la cita"
                    value={form.notas}
                    onChange={(e) =>
                      setForm({ ...form, notas: e.target.value })
                    }
                  />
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

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Guardando..." : "Guardar reserva"}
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
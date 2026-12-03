import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import apiClient from "../api/apiClient";
import "../styles/reports.css";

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

async function fetchAppointmentsByBarbersAndDates(tenantId, barbers, dates) {
  if (!tenantId || !Array.isArray(barbers) || barbers.length === 0) {
    return [];
  }

  const barberIds = barbers
    .map((b) => Number(b.id ?? b.barber_id ?? b.barbero_id))
    .filter((id) => Number.isInteger(id) && id > 0);

  if (barberIds.length === 0) return [];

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
  const seenIds = new Set();
  const merged = [];

  results.flat().forEach((apt, index) => {
    const key =
      apt.id ??
      apt.cita_id ??
      `${apt.barber_id}-${apt.fecha}-${apt.hora_inicio}-${index}`;
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(apt);
    }
  });

  return merged;
}

function getAppointmentDate(apt) {
  const raw =
    apt.fecha ||
    apt.date ||
    apt.fecha_cita ||
    apt.appointment_date ||
    apt.created_at ||
    "";
  return String(raw).slice(0, 10);
}

function isWithinPeriod(dateStr, period) {
  if (!dateStr || period === "all") return true;

  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return true;

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === "today") {
    return parsed.getTime() === todayStart.getTime();
  }

  if (period === "week") {
    const dayOfWeek = todayStart.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - diffToMonday);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return parsed >= weekStart && parsed <= weekEnd;
  }

  if (period === "month") {
    return (
      parsed.getFullYear() === now.getFullYear() &&
      parsed.getMonth() === now.getMonth()
    );
  }

  if (period === "quarter") {
    const quarterStart = new Date(todayStart);
    quarterStart.setMonth(todayStart.getMonth() - 3);
    return parsed >= quarterStart && parsed <= todayStart;
  }

  return true;
}

function formatCOP(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export default function ReportsPage() {
  const [period, setPeriod] = useState("all");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [loading, setLoading] = useState(true);
  const [liveAppointments, setLiveAppointments] = useState([]);
  const [liveBarbers, setLiveBarbers] = useState([]);
  const [liveServices, setLiveServices] = useState([]);
  const [liveBranches, setLiveBranches] = useState([]);
  const [branches, setBranches] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadReportSources();
  }, []);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  async function loadReportSources() {
    try {
      setLoading(true);
      const user = getStoredUser();
      const tenantId = user?.tenant_id;

      const [barbersRes, servicesRes, branchesRes] = await Promise.allSettled([
        fetchTenantList(tenantId, "barbers", ["barbers", "barberos"]),
        fetchTenantList(tenantId, "services", ["services", "servicios"]),
        fetchTenantList(tenantId, "branches", ["branches", "sucursales"])
      ]);

      const barbersData =
        barbersRes.status === "fulfilled" ? barbersRes.value : [];
      const servicesData =
        servicesRes.status === "fulfilled" ? servicesRes.value : [];
      const branchesData =
        branchesRes.status === "fulfilled" ? branchesRes.value : [];

      const datesToCheck = getDatesAroundToday(30, 15);
      const appointmentsData = await fetchAppointmentsByBarbersAndDates(
        tenantId,
        barbersData,
        datesToCheck
      );

      const branchNames = branchesData
        .map((b) => b.name || b.nombre)
        .filter(Boolean);
      setBranches([...new Set(branchNames)]);
      setLiveBranches(branchesData);
      setLiveBarbers(barbersData);
      setLiveServices(servicesData);
      setLiveAppointments(appointmentsData);
    } catch (error) {
      console.error("Error cargando datos de reportes:", error);
      showToast("No se pudieron cargar los datos de reportes", "error");
    } finally {
      setLoading(false);
    }
  }

  const reportSummary = useMemo(() => {
    const branchById = new Map();
    liveBranches.forEach((br) => {
      const id = br.id ?? br.branch_id ?? br.sucursal_id;
      const name = br.name || br.nombre;
      if (id !== undefined && name) branchById.set(Number(id), name);
    });

    const serviceById = new Map();
    const serviceByName = new Map();
    liveServices.forEach((srv) => {
      const id = srv.id ?? srv.service_id ?? srv.servicio_id;
      const name = srv.name || srv.nombre || "Servicio";
      const price = Number(srv.price ?? srv.precio ?? 0);
      if (id !== undefined) serviceById.set(Number(id), { name, price });
      serviceByName.set(String(name).toLowerCase().trim(), { name, price });
    });

    const barberById = new Map();
    liveBarbers.forEach((b) => {
      const id = Number(b.id ?? b.barber_id ?? b.barbero_id);
      const name = b.name || b.nombre || b.full_name || "Barbero";
      const branchId = b.branch_id ?? b.sucursal_id;
      const branchName =
        b.branch ||
        b.sucursal ||
        b.branch_name ||
        b.sucursal_nombre ||
        branchById.get(Number(branchId)) ||
        "Sin sede";
      if (Number.isInteger(id) && id > 0) {
        barberById.set(id, { name, branchName });
      }
    });

    const filteredAppointments = liveAppointments.filter((apt) => {
      const aptDate = getAppointmentDate(apt);
      if (!isWithinPeriod(aptDate, period)) return false;

      if (selectedBranch === "all") return true;

      const barberId = Number(apt.barber_id ?? apt.barbero_id);
      const branchId = apt.branch_id ?? apt.sucursal_id;
      const barberInfo = barberById.get(barberId);
      const branchName =
        apt.branch ||
        apt.sucursal ||
        apt.branch_name ||
        apt.sucursal_nombre ||
        branchById.get(Number(branchId)) ||
        barberInfo?.branchName ||
        "";

      return branchName === selectedBranch;
    });

    let totalRevenue = 0;
    let confirmedCount = 0;
    const serviceCounter = {};
    const barberCounter = {};

    filteredAppointments.forEach((apt) => {
      const serviceId = Number(apt.service_id ?? apt.servicio_id);
      const serviceInfo = serviceById.get(serviceId);
      const rawSrvName =
        apt.service ||
        apt.servicio_nombre ||
        apt.service_name ||
        serviceInfo?.name ||
        "Servicio";
      const srvName =
        serviceByName.get(String(rawSrvName).toLowerCase().trim())?.name ||
        rawSrvName;

      const barberId = Number(apt.barber_id ?? apt.barbero_id);
      const barberInfo = barberById.get(barberId);
      const barberName =
        apt.barber ||
        apt.barbero_nombre ||
        apt.barber_name ||
        barberInfo?.name ||
        "Barbero asignado";

      const branchId = apt.branch_id ?? apt.sucursal_id;
      const branchName =
        apt.branch ||
        apt.sucursal ||
        apt.branch_name ||
        apt.sucursal_nombre ||
        branchById.get(Number(branchId)) ||
        barberInfo?.branchName ||
        "Sin sede";

      const status = String(apt.status || apt.estado || "").toUpperCase();
      const price =
        Number(apt.precio ?? apt.price ?? apt.servicio_precio) ||
        serviceInfo?.price ||
        serviceByName.get(String(srvName).toLowerCase().trim())?.price ||
        0;

      const isConfirmedOrCompleted =
        status.includes("CONFIRM") || status.includes("COMPLET");

      if (isConfirmedOrCompleted) {
        confirmedCount += 1;
        totalRevenue += price;
      }

      if (!serviceCounter[srvName]) {
        serviceCounter[srvName] = { name: srvName, count: 0, revenue: 0 };
      }
      serviceCounter[srvName].count += 1;
      if (isConfirmedOrCompleted) {
        serviceCounter[srvName].revenue += price;
      }

      const barberKey = barberId > 0 ? `barber-${barberId}` : barberName;
      if (!barberCounter[barberKey]) {
        barberCounter[barberKey] = {
          id: barberKey,
          barber: barberName,
          branch: branchName,
          completedAppointments: 0,
          revenue: 0,
          occupancy: 0
        };
      }
      barberCounter[barberKey].completedAppointments += 1;
      if (isConfirmedOrCompleted) {
        barberCounter[barberKey].revenue += price;
      }
    });

    const totalAppointments = filteredAppointments.length;
    const averageTicket =
      confirmedCount > 0 ? Math.round(totalRevenue / confirmedCount) : 0;
    const completionRate =
      totalAppointments > 0
        ? Math.round((confirmedCount / totalAppointments) * 100)
        : 0;

    const topServices = Object.values(serviceCounter)
      .sort((a, b) => b.count - a.count)
      .map((item) => ({
        ...item,
        percentage:
          totalAppointments > 0
            ? Math.round((item.count / totalAppointments) * 100)
            : 0
      }));

    const barberPerformance = Object.values(barberCounter)
      .sort((a, b) => b.revenue - a.revenue)
      .map((b) => ({
        ...b,
        averageTicket:
          b.completedAppointments > 0
            ? Math.round(b.revenue / b.completedAppointments)
            : 0,
        occupancy:
          totalAppointments > 0
            ? Math.min(
                100,
                Math.round((b.completedAppointments / totalAppointments) * 100)
              )
            : 0
      }));

    return {
      totalRevenue,
      totalAppointments,
      confirmedCount,
      averageTicket,
      completionRate,
      barberPerformance,
      topServices
    };
  }, [liveAppointments, liveBarbers, liveServices, liveBranches, period, selectedBranch]);

  function handleExportCSV() {
    const headers = [
      "Barbero",
      "Sucursal",
      "Citas Registradas",
      "Ingresos (COP)",
      "Ticket Promedio (COP)",
      "Participacion (%)"
    ];

    const rows = reportSummary.barberPerformance.map((item) => [
      `"${item.barber}"`,
      `"${item.branch}"`,
      item.completedAppointments,
      item.revenue,
      item.averageTicket,
      `${item.occupancy}%`
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reporte_barbershop_${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Reporte exportado en CSV correctamente");
  }

  return (
    <DashboardLayout>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      <div className="reports-page">
        <div className="reports-header">
          <div>
            <h1 className="reports-title">Reportes</h1>
            <p className="reports-description">
              Indicadores financieros, productividad por barbero y servicios más solicitados.
            </p>
          </div>

          <div className="reports-controls">
            <select
              aria-label="Filtrar por período"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              style={{
                height: "42px",
                padding: "0 36px 0 14px",
                borderRadius: "10px",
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
                backgroundPosition: "right 12px center",
                backgroundSize: "15px"
              }}
            >
              <option value="all">Todo el historial</option>
              <option value="today">Hoy</option>
              <option value="week">Esta semana</option>
              <option value="month">Este mes</option>
              <option value="quarter">Últimos 3 meses</option>
            </select>

            <select
              aria-label="Filtrar por sucursal"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              style={{
                height: "42px",
                padding: "0 36px 0 14px",
                borderRadius: "10px",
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
                backgroundPosition: "right 12px center",
                backgroundSize: "15px"
              }}
            >
              <option value="all">Todas las sucursales</option>
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="reports-export-button"
              onClick={handleExportCSV}
            >
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="reports-kpi-grid">
          <div className="reports-kpi-card">
            <span className="kpi-label">Ingresos estimados</span>
            <strong className="kpi-value">
              {loading ? "..." : formatCOP(reportSummary.totalRevenue)}
            </strong>
            <span className="kpi-trend positive">
              Sincronizado con base de datos
            </span>
          </div>

          <div className="reports-kpi-card">
            <span className="kpi-label">Citas atendidas</span>
            <strong className="kpi-value">
              {loading ? "..." : reportSummary.totalAppointments}
            </strong>
            <span className="kpi-trend neutral">
              {reportSummary.confirmedCount} confirmadas o completadas
            </span>
          </div>

          <div className="reports-kpi-card">
            <span className="kpi-label">Ticket promedio</span>
            <strong className="kpi-value">
              {loading ? "..." : formatCOP(reportSummary.averageTicket)}
            </strong>
            <span className="kpi-trend positive">Por cita válida</span>
          </div>

          <div className="reports-kpi-card">
            <span className="kpi-label">Tasa de cumplimiento</span>
            <strong className="kpi-value">
              {loading ? "..." : `${reportSummary.completionRate}%`}
            </strong>
            <span className="kpi-trend positive">Agenda efectiva</span>
          </div>
        </div>

        <div className="reports-content-grid">
          <div className="reports-card">
            <div className="reports-card-header">
              <h2>Rendimiento por Barbero</h2>
              <span className="reports-badge">
                {reportSummary.barberPerformance.length} activos
              </span>
            </div>

            <table className="reports-table">
              <thead>
                <tr>
                  <th>Barbero</th>
                  <th>Sucursal</th>
                  <th>Citas</th>
                  <th>Ticket Prom.</th>
                  <th>Ingresos</th>
                </tr>
              </thead>
              <tbody>
                {reportSummary.barberPerformance.length === 0 ? (
                  <tr>
                    <td colSpan="5">No hay datos para este filtro</td>
                  </tr>
                ) : (
                  reportSummary.barberPerformance.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.barber}</strong>
                      </td>
                      <td>{item.branch}</td>
                      <td>{item.completedAppointments}</td>
                      <td>{formatCOP(item.averageTicket)}</td>
                      <td>
                        <span className="revenue-pill">
                          {formatCOP(item.revenue)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="reports-card">
            <div className="reports-card-header">
              <h2>Servicios más solicitados</h2>
              <span className="reports-badge">Top demanda</span>
            </div>

            <div className="services-ranking-list">
              {reportSummary.topServices.length === 0 ? (
                <p style={{ color: "#64748b", padding: "12px 0" }}>
                  No hay servicios registrados para este filtro.
                </p>
              ) : (
                reportSummary.topServices.map((srv) => (
                  <div key={srv.name} className="service-ranking-item">
                    <div className="service-ranking-top">
                      <div>
                        <strong className="service-ranking-name">
                          {srv.name}
                        </strong>
                        <span className="service-ranking-meta">
                          {srv.count} reservas · {formatCOP(srv.revenue)}
                        </span>
                      </div>
                      <span className="service-ranking-percent">
                        {srv.percentage}%
                      </span>
                    </div>

                    <div className="service-progress-track">
                      <div
                        className="service-progress-fill"
                        style={{ width: `${Math.min(100, srv.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
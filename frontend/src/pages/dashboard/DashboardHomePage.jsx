import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import apiClient from "../../api/apiClient";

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

function getDatesAroundToday(daysBack = 15, daysForward = 15) {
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
    const key = apt.id ?? apt.cita_id ?? `${apt.barber_id}-${apt.fecha}-${apt.hora_inicio}-${index}`;
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(apt);
    }
  });

  return merged;
}

function formatCOP(amount) {
  const num = Number(amount || 0);
  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(1).replace(".", ",")}M`;
  }
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(num);
}

export default function DashboardHomePage() {
  const user = getStoredUser();

  const [stats, setStats] = useState({
    appointmentsToday: 0,
    activeClients: 0,
    monthlyRevenue: 0,
    occupancyRate: 0,
    totalAppointments: 0,
    activeServices: 0,
    totalBarbers: 0,
    totalBranches: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardMetrics();
  }, []);

  async function loadDashboardMetrics() {
    try {
      setLoading(true);
      const currentUser = getStoredUser();
      const tenantId = currentUser?.tenant_id;

      const [clientsRes, servicesRes, barbersRes, branchesRes] =
        await Promise.allSettled([
          fetchTenantList(tenantId, "clients", ["clients", "clientes"]),
          fetchTenantList(tenantId, "services", ["services", "servicios"]),
          fetchTenantList(tenantId, "barbers", ["barbers", "barberos"]),
          fetchTenantList(tenantId, "branches", ["branches", "sucursales"])
        ]);

      const clients =
        clientsRes.status === "fulfilled" ? clientsRes.value : [];
      const services =
        servicesRes.status === "fulfilled" ? servicesRes.value : [];
      const barbers =
        barbersRes.status === "fulfilled" ? barbersRes.value : [];
      const branches =
        branchesRes.status === "fulfilled" ? branchesRes.value : [];

      const datesToCheck = getDatesAroundToday(15, 15);
      const appointments = await fetchAppointmentsByBarbersAndDates(
        tenantId,
        barbers,
        datesToCheck
      );

      const servicePriceMap = new Map();
      services.forEach((srv) => {
        const id = srv.id ?? srv.service_id;
        const price = Number(srv.precio ?? srv.price ?? 0);
        if (id !== undefined) servicePriceMap.set(Number(id), price);
      });

      const now = new Date();
      const localToday = formatLocalDate(now);
      const currentMonthPrefix = localToday.slice(0, 7);

      const appointmentsToday = appointments.filter((apt) => {
        const rawDate = String(
          apt.fecha || apt.date || apt.fecha_cita || ""
        ).slice(0, 10);
        return rawDate === localToday;
      }).length;

      const activeClients = clients.filter((c) => {
        const estado = String(c.estado || c.status || "ACTIVO").toUpperCase();
        return estado !== "INACTIVO";
      }).length;

      const monthlyRevenue = appointments.reduce((sum, apt) => {
        const rawDate = String(
          apt.fecha || apt.date || apt.fecha_cita || ""
        ).slice(0, 7);
        const estado = String(apt.estado || apt.status || "").toUpperCase();
        const serviceId = Number(apt.service_id ?? apt.servicio_id);
        const price =
          Number(apt.precio ?? apt.price ?? apt.servicio_precio) ||
          servicePriceMap.get(serviceId) ||
          0;
        const isValidStatus =
          estado === "COMPLETADA" ||
          estado === "CONFIRMADA" ||
          estado.includes("COMPLET") ||
          estado.includes("CONFIRM");
        if (rawDate === currentMonthPrefix && isValidStatus) {
          return sum + price;
        }
        return sum;
      }, 0);

      const effectiveAppointments = appointments.filter((apt) => {
        const estado = String(apt.estado || apt.status || "").toUpperCase();
        return estado !== "CANCELADA" && estado !== "NO_ASISTIO";
      }).length;

      const occupancyRate =
        appointments.length > 0
          ? Math.min(
              100,
              Math.round((effectiveAppointments / appointments.length) * 100)
            )
          : 0;

      const activeServicesCount = services.filter((s) => {
        const estado = String(s.estado || s.status || "ACTIVO").toUpperCase();
        return estado !== "INACTIVO";
      }).length;

      setStats({
        appointmentsToday,
        activeClients: activeClients || clients.length,
        monthlyRevenue,
        occupancyRate,
        totalAppointments: appointments.length,
        activeServices: activeServicesCount,
        totalBarbers: barbers.length,
        totalBranches: branches.length
      });
    } catch (err) {
      console.error("Error cargando metricas del dashboard:", err);
    } finally {
      setLoading(false);
    }
  }

  const executiveKpis = [
    {
      title: "Reservas Hoy",
      value: loading ? "..." : String(stats.appointmentsToday),
      trend: "Datos en tiempo real",
      icon: "📅",
      color: "#2563eb",
      bg: "linear-gradient(135deg,#dbeafe,#bfdbfe)"
    },
    {
      title: "Clientes Activos",
      value: loading ? "..." : String(stats.activeClients),
      trend: "Registrados en tenant",
      icon: "👥",
      color: "#059669",
      bg: "linear-gradient(135deg,#d1fae5,#a7f3d0)"
    },
    {
      title: "Ingresos del Mes",
      value: loading ? "..." : formatCOP(stats.monthlyRevenue),
      trend: "Citas confirmadas/completadas",
      icon: "💰",
      color: "#d97706",
      bg: "linear-gradient(135deg,#fef3c7,#fde68a)"
    },
    {
      title: "Ocupación",
      value: loading ? "..." : `${stats.occupancyRate}%`,
      trend: "Agenda efectiva",
      icon: "📈",
      color: "#7c3aed",
      bg: "linear-gradient(135deg,#ede9fe,#ddd6fe)"
    }
  ];

  const modules = [
    {
      title: "Reservas",
      value: loading ? "..." : String(stats.totalAppointments),
      subtitle: "Reservas registradas",
      color: "#2563eb",
      bg: "#dbeafe",
      icon: "📅"
    },
    {
      title: "Servicios",
      value: loading ? "..." : String(stats.activeServices),
      subtitle: "Servicios activos",
      color: "#047857",
      bg: "#d1fae5",
      icon: "✂️"
    },
    {
      title: "Barberos",
      value: loading ? "..." : String(stats.totalBarbers),
      subtitle: "Personal registrado",
      color: "#b45309",
      bg: "#fef3c7",
      icon: "💈"
    },
    {
      title: "Sucursales",
      value: loading ? "..." : String(stats.totalBranches),
      subtitle: "Sedes registradas",
      color: "#6d28d9",
      bg: "#ede9fe",
      icon: "🏢"
    }
  ];

  return (
    <DashboardLayout>
      <div style={{ marginBottom: "35px" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "44px",
            fontWeight: "800",
            color: "#0f172a"
          }}
        >
          Hola, {user?.nombre || user?.name || "Administrador"} 👋
        </h1>
        <p
          style={{
            marginTop: "10px",
            color: "#64748b",
            fontSize: "17px"
          }}
        >
          Bienvenido al centro de administración de BarberShop SaaS.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
          gap: "22px",
          marginBottom: "35px"
        }}
      >
        {executiveKpis.map((item) => (
          <div
            key={item.title}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-6px)";
              e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,.10)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 8px 18px rgba(0,0,0,.05)";
            }}
            style={{
              background: item.bg,
              padding: "28px",
              borderRadius: "24px",
              transition: ".25s ease",
              cursor: "pointer",
              boxShadow: "0 8px 18px rgba(0,0,0,.05)"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div
                  style={{
                    color: item.color,
                    fontWeight: "700",
                    fontSize: "18px"
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    marginTop: "15px",
                    fontSize: "48px",
                    fontWeight: "800",
                    color: item.color
                  }}
                >
                  {item.value}
                </div>
              </div>
              <div style={{ fontSize: "42px" }}>{item.icon}</div>
            </div>
            <div
              style={{
                marginTop: "15px",
                color: "#475569",
                fontWeight: "600"
              }}
            >
              {item.trend}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ margin: 0, fontSize: "28px", color: "#111827" }}>
          Módulos del Sistema
        </h2>
        <p style={{ color: "#64748b", marginTop: "8px" }}>
          Resumen general de la operación.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
          gap: "25px"
        }}
      >
        {modules.map((card) => (
          <div
            key={card.title}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-6px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
            }}
            style={{
              background: card.bg,
              borderRadius: "24px",
              padding: "28px",
              transition: ".25s ease",
              boxShadow: "0 8px 18px rgba(0,0,0,.05)",
              cursor: "pointer"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, color: card.color, fontSize: "24px" }}>
                {card.icon} {card.title}
              </h3>
              <div
                style={{
                  color: card.color,
                  fontSize: "32px",
                  fontWeight: "800"
                }}
              >
                {card.value}
              </div>
            </div>
            <p style={{ marginTop: "30px", color: "#64748b" }}>
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
import DashboardLayout from "../../layouts/DashboardLayout";

export default function DashboardHomePage() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const executiveKpis = [
    {
      title: "Reservas Hoy",
      value: "24",
      trend: "+12%",
      icon: "📅",
      color: "#2563eb",
      bg: "linear-gradient(135deg,#dbeafe,#bfdbfe)",
    },
    {
      title: "Clientes Activos",
      value: "186",
      trend: "+18",
      icon: "👥",
      color: "#059669",
      bg: "linear-gradient(135deg,#d1fae5,#a7f3d0)",
    },
    {
      title: "Ingresos del Mes",
      value: "$4.2M",
      trend: "+22%",
      icon: "💰",
      color: "#d97706",
      bg: "linear-gradient(135deg,#fef3c7,#fde68a)",
    },
    {
      title: "Ocupación",
      value: "82%",
      trend: "+5%",
      icon: "📈",
      color: "#7c3aed",
      bg: "linear-gradient(135deg,#ede9fe,#ddd6fe)",
    },
  ];

  const modules = [
    {
      title: "Reservas",
      value: "0",
      subtitle: "Reservas registradas",
      color: "#2563eb",
      bg: "#dbeafe",
      icon: "📅",
    },
    {
      title: "Servicios",
      value: "0",
      subtitle: "Servicios activos",
      color: "#047857",
      bg: "#d1fae5",
      icon: "✂️",
    },
    {
      title: "Barberos",
      value: "0",
      subtitle: "Personal registrado",
      color: "#b45309",
      bg: "#fef3c7",
      icon: "💈",
    },
    {
      title: "Sucursales",
      value: "0",
      subtitle: "Sedes registradas",
      color: "#6d28d9",
      bg: "#ede9fe",
      icon: "🏢",
    },
  ];

  return (
    <DashboardLayout>
      {/* ENCABEZADO */}

      <div
        style={{
          marginBottom: "35px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "44px",
            fontWeight: "800",
            color: "#0f172a",
          }}
        >
          Hola, {user?.nombre} 👋
        </h1>

        <p
          style={{
            marginTop: "10px",
            color: "#64748b",
            fontSize: "17px",
          }}
        >
          Bienvenido al centro de administración
          de BarberShop SaaS.
        </p>
      </div>

      {/* KPIs EJECUTIVOS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(260px,1fr))",
          gap: "22px",
          marginBottom: "35px",
        }}
      >
        {executiveKpis.map((item) => (
          <div
            key={item.title}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform =
                "translateY(-6px)";
              e.currentTarget.style.boxShadow =
                "0 20px 40px rgba(0,0,0,.10)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform =
                "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 8px 18px rgba(0,0,0,.05)";
            }}
            style={{
              background: item.bg,
              padding: "28px",
              borderRadius: "24px",
              transition: ".25s ease",
              cursor: "pointer",
              boxShadow:
                "0 8px 18px rgba(0,0,0,.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    color: item.color,
                    fontWeight: "700",
                    fontSize: "18px",
                  }}
                >
                  {item.title}
                </div>

                <div
                  style={{
                    marginTop: "15px",
                    fontSize: "48px",
                    fontWeight: "800",
                    color: item.color,
                  }}
                >
                  {item.value}
                </div>
              </div>

              <div
                style={{
                  fontSize: "42px",
                }}
              >
                {item.icon}
              </div>
            </div>

            <div
              style={{
                marginTop: "15px",
                color: "#475569",
                fontWeight: "600",
              }}
            >
              {item.trend} respecto al
              periodo anterior
            </div>
          </div>
        ))}
      </div>

      {/* TITULO SECCIÓN */}

      <div
        style={{
          marginBottom: "20px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "28px",
            color: "#111827",
          }}
        >
          Módulos del Sistema
        </h2>

        <p
          style={{
            color: "#64748b",
            marginTop: "8px",
          }}
        >
          Resumen general de la operación.
        </p>
      </div>

      {/* MODULOS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(280px,1fr))",
          gap: "25px",
        }}
      >
        {modules.map((card) => (
          <div
            key={card.title}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform =
                "translateY(-6px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform =
                "translateY(0)";
            }}
            style={{
              background: card.bg,
              borderRadius: "24px",
              padding: "28px",
              transition: ".25s ease",
              boxShadow:
                "0 8px 18px rgba(0,0,0,.05)",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: card.color,
                  fontSize: "24px",
                }}
              >
                {card.icon} {card.title}
              </h3>

              <div
                style={{
                  color: card.color,
                  fontSize: "32px",
                  fontWeight: "800",
                }}
              >
                {card.value}
              </div>
            </div>

            <p
              style={{
                marginTop: "30px",
                color: "#64748b",
              }}
            >
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
import { Link } from "react-router";

export default function DashboardLayout({
  children,
}) {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/login";
  }

  const currentPath =
    window.location.pathname;

  const menu = [
    {
      label: "Dashboard",
      icon: "📊",
      path: "/dashboard",
    },
    {
      label: "Reservas",
      icon: "📅",
      path: "/appointments",
    },
    {
      label: "Clientes",
      icon: "👥",
      path: "/clients",
    },
    {
      label: "Servicios",
      icon: "✂️",
      path: "/services",
    },
    {
      label: "Barberos",
      icon: "💈",
      path: "/barbers",
    },
    {
      label: "Sucursales",
      icon: "🏢",
      path: "/branches",
    },
    {
      label: "Reportes",
      icon: "📈",
      path: "/reports",
    },
    {
      label: "Configuración",
      icon: "⚙️",
      path: "/settings",
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f4f6f9",
      }}
    >
      {/* SIDEBAR */}

      <aside
        style={{
          width: "320px",
          background:
            "linear-gradient(180deg,#09111f,#111827)",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          padding: "28px",
          boxShadow:
            "8px 0 24px rgba(0,0,0,.15)",
        }}
      >
        {/* LOGO */}

        <div
          style={{
            textAlign: "center",
            paddingBottom: "28px",
            marginBottom: "30px",
            borderBottom:
              "1px solid rgba(255,255,255,.08)",
          }}
        >
          <div
            style={{
              fontSize: "55px",
              marginBottom: "10px",
            }}
          >
            💈
          </div>

          <h1
            style={{
              margin: 0,
              color: "#ffffff",
              fontSize: "32px",
              fontWeight: "800",
              letterSpacing: ".5px",
            }}
          >
            BarberShop
          </h1>

          <div
            style={{
              color: "#3b82f6",
              fontSize: "15px",
              fontWeight: "700",
              marginTop: "5px",
            }}
          >
            SaaS Enterprise
          </div>

          <p
            style={{
              color: "#94a3b8",
              fontSize: "12px",
              marginTop: "12px",
              lineHeight: "20px",
            }}
          >
            Plataforma integral para la
            administración profesional
            de barberías
          </p>
        </div>

        {/* MENÚ */}

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {menu.map((item) => {
            const active =
              currentPath === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background =
                      "rgba(255,255,255,.08)";
                    e.currentTarget.style.transform =
                      "translateX(8px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 25px rgba(0,0,0,.15)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background =
                      "transparent";
                    e.currentTarget.style.transform =
                      "translateX(0)";
                    e.currentTarget.style.boxShadow =
                      "none";
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  textDecoration: "none",
                  color: "white",
                  padding: "18px 20px",
                  borderRadius: "16px",
                  transition: "all .25s ease",
                  fontSize: "15px",
                  fontWeight: "600",
                  background: active
                    ? "linear-gradient(135deg,#2563eb,#3b82f6)"
                    : "transparent",
                  boxShadow: active
                    ? "0 10px 25px rgba(37,99,235,.35)"
                    : "none",
                }}
              >
                <span
                  style={{
                    fontSize: "18px",
                  }}
                >
                  {item.icon}
                </span>

                {item.label}
              </Link>
            );
          })}
        </nav>

        <div
          style={{
            flex: 1,
          }}
        />

        {/* CERRAR SESIÓN */}

        <button
          onClick={logout}
          onMouseEnter={(e) => {
            e.currentTarget.style.background =
              "#b91c1c";
            e.currentTarget.style.transform =
              "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background =
              "#dc2626";
            e.currentTarget.style.transform =
              "translateY(0)";
          }}
          style={{
            width: "100%",
            border: "none",
            background: "#dc2626",
            color: "white",
            padding: "16px",
            borderRadius: "16px",
            cursor: "pointer",
            fontWeight: "700",
            fontSize: "15px",
            transition: ".25s",
          }}
        >
          🚪 Cerrar sesión
        </button>

        <div
          style={{
            textAlign: "center",
            color: "#64748b",
            marginTop: "18px",
            fontSize: "12px",
          }}
        >
          BarberShop SaaS v1.0
        </div>
      </aside>

      {/* CONTENIDO */}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* HEADER */}

        <header
          style={{
            background: "#ffffff",
            height: "95px",
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            padding: "0 35px",
            borderBottom:
              "1px solid #e5e7eb",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "30px",
                fontWeight: "800",
                color: "#111827",
              }}
            >
              Centro de Administración
            </h2>

            <div
              style={{
                color: "#2563eb",
                fontSize: "15px",
                fontWeight: "700",
                marginTop: "4px",
              }}
            >
              BarberShop SaaS Enterprise
            </div>
          </div>

          {/* PERFIL */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "15px",
              padding: "12px 18px",
              borderRadius: "18px",
              background: "#f8fafc",
              border:
                "1px solid #e5e7eb",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg,#2563eb,#4f46e5)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "800",
                fontSize: "18px",
              }}
            >
              {user?.nombre?.charAt(0)}
            </div>

            <div>
              <div
                style={{
                  fontWeight: "700",
                  color: "#111827",
                }}
              >
                {user?.nombre}{" "}
                {user?.apellido}
              </div>

              <div
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                }}
              >
                {user?.rol}
              </div>
            </div>
          </div>
        </header>

        {/* CONTENIDO */}

        <main
          style={{
            padding: "35px",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
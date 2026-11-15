export default function DashboardPage() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/login";
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        padding: "40px"
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto"
        }}
      >
        <h1
          style={{
            fontSize: "36px",
            marginBottom: "10px"
          }}
        >
          💈 BarberShop Manager
        </h1>

        <p
          style={{
            marginBottom: "30px",
            color: "#555"
          }}
        >
          Bienvenido al panel administrativo
        </p>

        <div
          style={{
            background: "#ffffff",
            padding: "25px",
            borderRadius: "16px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
            marginBottom: "20px"
          }}
        >
          <h2>👤 Información del usuario</h2>

          <p>
            <strong>Nombre:</strong>{" "}
            {user?.nombre} {user?.apellido}
          </p>

          <p>
            <strong>Correo:</strong>{" "}
            {user?.email}
          </p>

          <p>
            <strong>Rol:</strong>{" "}
            {user?.rol}
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
            marginBottom: "30px"
          }}
        >
          <div
            style={{
              background: "#2563eb",
              color: "#fff",
              padding: "20px",
              borderRadius: "16px"
            }}
          >
            <h3>Citas Hoy</h3>
            <h1>0</h1>
          </div>

          <div
            style={{
              background: "#10b981",
              color: "#fff",
              padding: "20px",
              borderRadius: "16px"
            }}
          >
            <h3>Clientes</h3>
            <h1>0</h1>
          </div>

          <div
            style={{
              background: "#f59e0b",
              color: "#fff",
              padding: "20px",
              borderRadius: "16px"
            }}
          >
            <h3>Servicios</h3>
            <h1>0</h1>
          </div>

          <div
            style={{
              background: "#ef4444",
              color: "#fff",
              padding: "20px",
              borderRadius: "16px"
            }}
          >
            <h3>Barberos</h3>
            <h1>0</h1>
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            background: "#ef4444",
            color: "#fff",
            border: "none",
            padding: "12px 20px",
            borderRadius: "10px",
            cursor: "pointer"
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </main>
  );
}
import "./DashboardLayout.css";

export default function DashboardLayout({
  children
}) {
  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">

        <div className="dashboard-logo">
          BarberShop SaaS
        </div>

        <nav className="dashboard-nav">

          <a href="/dashboard">
            🏠 Dashboard
          </a>

          <a href="#">
            📅 Agenda
          </a>

          <a href="#">
            👥 Clientes
          </a>

          <a href="#">
            ✂ Servicios
          </a>

          <a href="#">
            👨‍💼 Barberos
          </a>

          <a href="#">
            📦 Inventario
          </a>

          <a href="#">
            📈 Reportes
          </a>

          <a href="#">
            ⚙ Configuración
          </a>

        </nav>

      </aside>

      <main className="dashboard-content">
        {children}
      </main>

    </div>
  );
}
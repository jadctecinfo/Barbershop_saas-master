import { Component } from "react";
import { Navigate, Route, Routes } from "react-router";

import HomePage from "../pages/HomePage";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import BarbershopPage from "../pages/BarbershopPage";
import DashboardHomePage from "../pages/dashboard/DashboardHomePage";
import AppointmentsPage from "../pages/AppointmentsPage";
import CustomersPage from "../pages/CustomersPage";
import ServicesPage from "../pages/ServicesPage";
import BarbersPage from "../pages/BarbersPage";
import BranchesPage from "../pages/BranchesPage";
import ReportsPage from "../pages/ReportsPage";
import SettingsPage from "../pages/SettingsPage";

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Error al cargar la vista"
    };
  }

  componentDidCatch(error) {
    console.error("Error en ruta:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "32px", fontFamily: "sans-serif" }}>
          <h2>No se pudo cargar la sección</h2>
          <p>{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.assign("/dashboard")}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#2563eb",
              color: "#fff",
              cursor: "pointer"
            }}
          >
            Volver al Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AppRouter() {
  return (
    <RouteErrorBoundary>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/b/:slug" element={<BarbershopPage />} />
        <Route path="/dashboard/*" element={<DashboardHomePage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/clients" element={<CustomersPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/barbers" element={<BarbersPage />} />
        <Route path="/branches" element={<BranchesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RouteErrorBoundary>
  );
}
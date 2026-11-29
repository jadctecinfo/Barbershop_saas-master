import {
  Navigate,
  Route,
  Routes
} from "react-router";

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

export default function AppRouter() {
  return (
    <Routes>

      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/b/:slug"
        element={<BarbershopPage />}
      />

      <Route
        path="/dashboard/*"
        element={<DashboardHomePage />}
      />

      <Route
        path="/appointments"
        element={<AppointmentsPage />}
      />

      <Route
        path="/clients"
        element={<CustomersPage />}
      />

      <Route
        path="/services"
        element={<ServicesPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

      <Route
        path="/barbers"
        element={<BarbersPage />}
      />

      <Route
        path="/branches"
        element={<BranchesPage />}
      />

    </Routes>
  );
}
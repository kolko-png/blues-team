import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { MainLayout } from "@/components/layout/MainLayout";

import LoginPage from "@/pages/auth/Login";
import DashboardPage from "@/pages/dashboard/Dashboard";
import ClientListPage from "@/pages/clients/ClientList";
import KasPage from "@/pages/finance/kas/Kas";
import PemasukanPage from "@/pages/finance/pemasukan/Pemasukan";
import PengeluaranPage from "@/pages/finance/pengeluaran/Pengeluaran";
import ReportsPage from "@/pages/reports/Reports";
import ExportPage from "@/pages/export/Export";
import UserManagementPage from "@/pages/users/UserManagement";
import SettingsPage from "@/pages/settings/Settings";
import NotFoundPage from "@/pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Semua role login bisa akses */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/clients" element={<ClientListPage />} />
              <Route path="/finance/kas" element={<KasPage />} />
              <Route path="/finance/pemasukan" element={<PemasukanPage />} />
              <Route path="/finance/pengeluaran" element={<PengeluaranPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/export" element={<ExportPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Hanya owner & admin */}
          <Route element={<ProtectedRoute allowedRoles={["owner", "admin"]} />}>
            <Route element={<MainLayout />}>
              <Route path="/users" element={<UserManagementPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

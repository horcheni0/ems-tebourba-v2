import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import NotFound from "./pages/OtherPage/NotFound";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import QualityDocument from "./pages/QualityDocument";
import DocumentHistory from "./pages/DocumentHistory";
import UsersPage from "./pages/Users";
import DailyProductionPage from "./pages/DailyProduction";
import ReportsPage from "./pages/Reports";
import ObjectivesPage from "./pages/Objectives";
import ProductionStatsPage from "./pages/ProductionStats";
import FeederFormPage from "./pages/QualityFeeder/FeederFormPage";
import FeederListPage from "./pages/QualityFeeder/FeederListPage";
import TemperaturePage from "./pages/Temperature";
import TemperatureHistoryPage from "./pages/Temperature/TemperatureHistory";
import ThermalProfilePage from "./pages/Temperature/ThermalProfile";
import ThermalProfileHistoryPage from "./pages/Temperature/ThermalProfileHistory";
import ExportPage from "./pages/Export";
import FilterExportPage from "./pages/Export/FilterExport";
import AvisPage from "./pages/Avis";
import AvisHistoryPage from "./pages/Avis/AvisHistory";
import ClientsPage from "./pages/Clients";
import Login from "./pages/AuthPages/Login";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";
import { AuthProvider } from "./context/AuthContext";
import { RefreshProvider } from "./context/RefreshContext";

export default function App() {
  return (
    <AuthProvider>
      <RefreshProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            
            {/* Protected Routes */}
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Home />} />
              
              {/* Quality Dashboard */}
              <Route path="/quality-document" element={<QualityDocument />} />
              <Route path="/document-history" element={<DocumentHistory />} />
                <Route path="/temperature" element={<TemperaturePage />} />
                <Route path="/temperature-history" element={<TemperatureHistoryPage />} />
                <Route path="/thermal-profile" element={<ThermalProfilePage />} />
                <Route path="/thermal-profile-history" element={<ThermalProfileHistoryPage />} />
              <Route path="/feeder-form" element={<FeederFormPage />} />
              <Route path="/feeder-list" element={<FeederListPage />} />
              <Route path="/export" element={<ExportPage />} />
              <Route path="/export-filter" element={<FilterExportPage />} />
              <Route path="/avis" element={<AvisPage />} />
              <Route path="/avis-history" element={<AvisHistoryPage />} />
              
              {/* Factory Quality System */}
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/daily-production" element={<DailyProductionPage />} />
              <Route path="/production-stats" element={<ProductionStatsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/objectives" element={<ObjectivesPage />} />
            </Route>
            
            {/* Root redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Fallback Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </RefreshProvider>
    </AuthProvider>
  );
}

import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { I18nProvider } from './context/I18nContext';
import { ApiProvider } from './context/ApiContext';
import LoginPage from './pages/LoginPage';
import MainLayout from './components/layout/MainLayout';
import DashboardPage from './pages/DashboardPage';
import DsrPage from './pages/DsrPage';
import CustomersPage from './pages/CustomersPage';
import SuppliersPage from './pages/SuppliersPage';
import InvoicesPage from './pages/InvoicesPage';
import BillsPage from './pages/BillsPage';
import HrPage from './pages/HrPage';
import AttendancePage from './pages/AttendancePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

const App: React.FC = () => {
  return (
    <I18nProvider>
      <ApiProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ApiProvider>
    </I18nProvider>
  );
};

const PrivateRoute: React.FC<{ children: React.ReactElement, roles?: string[] }> = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />; // Or an unauthorized page
  }
  return children;
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="dsr" element={<PrivateRoute roles={['admin', 'agent', 'supervisor', 'accountant']}><DsrPage /></PrivateRoute>} />
          <Route path="customers" element={<PrivateRoute roles={['admin', 'agent', 'supervisor', 'accountant']}><CustomersPage /></PrivateRoute>} />
          <Route path="suppliers" element={<PrivateRoute roles={['admin', 'supervisor', 'accountant']}><SuppliersPage /></PrivateRoute>} />
          <Route path="invoices" element={<PrivateRoute roles={['admin', 'accountant']}><InvoicesPage /></PrivateRoute>} />
          <Route path="bills" element={<PrivateRoute roles={['admin', 'accountant']}><BillsPage /></PrivateRoute>} />
          <Route path="hr" element={<PrivateRoute roles={['admin', 'supervisor']}><HrPage /></PrivateRoute>} />
          <Route path="attendance" element={<PrivateRoute roles={['admin', 'agent', 'supervisor']}><AttendancePage /></PrivateRoute>} />
          <Route path="reports" element={<PrivateRoute roles={['admin', 'supervisor', 'accountant']}><ReportsPage /></PrivateRoute>} />
          <Route path="settings" element={<PrivateRoute roles={['admin']}><SettingsPage /></PrivateRoute>} />
        </Route>

        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </HashRouter>
  );
};


export default App;
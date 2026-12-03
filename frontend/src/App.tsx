import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import AppManagementPage from './pages/AppManagementPage';
import MessageLogsPage from './pages/MessageLogsPage';
import BroadcastPage from './pages/BroadcastPage';
import OtpMonitoringPage from './pages/OtpMonitoringPage';
import AdminLoginPage from './pages/AdminLoginPage';
import WorkflowsPage from './pages/WorkflowsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import { auth } from './services/auth';
import ShopLoginPage from './pages/ShopLoginPage';
import ShopDashboardPage from './pages/ShopDashboardPage';
import LandingPage from './pages/LandingPage';
import { shopAuth } from './services/shopAuth';
import Sidebar from './components/Sidebar';

const navItems: Array<{ icon: string; label: string; href: string }> = [
  { icon: '📧', label: 'Inbox', href: '/dashboard' },
  { icon: '📢', label: 'Broadcasts', href: '/broadcast' },
  { icon: '⚡', label: 'Auto-Replies', href: '/apps' },
  { icon: '📋', label: 'API Logs', href: '/logs' },
  { icon: '👥', label: 'Contacts', href: '/workflows' },
  { icon: '⚙️', label: 'Settings', href: '/settings' }
];

function AppLayout() {
  const navigate = useNavigate();

  const logout = () => {
    auth.clearToken();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-100 text-slate-900">
      <Sidebar items={navItems} onLogout={logout} />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Navigate replace to="/dashboard" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/apps" element={<AppManagementPage />} />
          <Route path="/logs" element={<MessageLogsPage />} />
          <Route path="/broadcast" element={<BroadcastPage />} />
          <Route path="/otp" element={<OtpMonitoringPage />} />
          <Route path="/workflows" element={<WorkflowsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => auth.isLoggedIn());
  const [shopLoggedIn, setShopLoggedIn] = useState(() => shopAuth.isLoggedIn());

  useEffect(() => auth.subscribe(() => setLoggedIn(auth.isLoggedIn())), []);
  useEffect(() => shopAuth.subscribe(() => setShopLoggedIn(shopAuth.isLoggedIn())), []);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={loggedIn ? <Navigate replace to="/dashboard" /> : <AdminLoginPage />} />
      <Route path="/shop/login" element={shopLoggedIn ? <Navigate replace to="/shop/dashboard" /> : <ShopLoginPage />} />
      <Route path="/shop/dashboard" element={shopLoggedIn ? <ShopDashboardPage /> : <Navigate replace to="/shop/login" />} />
      <Route path="/*" element={loggedIn ? <AppLayout /> : <Navigate replace to="/" />} />
    </Routes>
  );
}

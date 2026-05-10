import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import CustomerLayout from './components/CustomerLayout.jsx';
import Home from './pages/Home.jsx';
import MenuPage from './pages/MenuPage.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import NotFound from './pages/NotFound.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import AdminMenuBuilder from './admin/AdminMenuBuilder.jsx';
import AdminOrders from './admin/AdminOrders.jsx';
import AdminCustomers from './admin/AdminCustomers.jsx';
import AdminReports from './admin/AdminReports.jsx';
import AdminSettings from './admin/AdminSettings.jsx';
import AdminTodaysMenu from './admin/AdminTodaysMenu.jsx';
import { useSettingsStore } from './store/settings.js';
import { useAuthStore } from './store/auth.js';
import { api } from './api/client.js';

export default function App() {
  const fetchSettings = useSettingsStore((s) => s.fetch);
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    fetchSettings();
    // Try silent refresh on app load (in case there's a refresh cookie)
    api
      .post('/auth/refresh')
      .then(({ data }) => setSession({ accessToken: data.accessToken, user: data.user }))
      .catch(() => {});
    // poll settings every 60s so booking lock chip stays accurate
    const t = setInterval(fetchSettings, 60000);
    return () => clearInterval(t);
  }, [fetchSettings, setSession]);

  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="todays-menu" element={<AdminTodaysMenu />} />
        <Route path="menu-builder" element={<AdminMenuBuilder />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

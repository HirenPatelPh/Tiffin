import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth.js';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const user = useAuthStore((s) => s.user);
  const loc = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

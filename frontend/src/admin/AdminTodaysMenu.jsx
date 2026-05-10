import { Navigate } from 'react-router-dom';

export default function AdminTodaysMenu() {
  // Redirect to menu builder with today's date selected
  return <Navigate to="/admin/menu-builder" replace />;
}

import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();

  // Redirect admin/superadmin to Admin page
  if (user && ['admin', 'superadmin'].includes(user.role)) {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/profile?tab=overview" replace />;
}

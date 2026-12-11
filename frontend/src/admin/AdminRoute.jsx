import { Navigate } from 'react-router-dom';
import { useAuth } from '../admin/AuthContext'; 

export default function AdminRoute({ children }) {
  const { user } = useAuth();
  const rol = user?.rol || user?.role;
  if (!user) return <Navigate to="/login" replace />;
  if (rol !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

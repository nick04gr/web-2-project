import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps a group of routes that require being logged in. Pass `roles` to
// further restrict to specific roles (e.g. roles={['administrator']}).
// Uses react-router's nested-route pattern: this renders an <Outlet />
// for whichever child route matched.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still restoring the session from localStorage — wait rather than
  // redirecting, or a logged-in user would flash to /login on every reload.
  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

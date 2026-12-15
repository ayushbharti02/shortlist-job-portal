import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PageLoader } from './ui';

export default function ProtectedRoute({ role }) {
  const { user, ready } = useSelector((s) => s.auth);
  const loc = useLocation();
  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/dashboard'} replace />;
  return <Outlet />;
}

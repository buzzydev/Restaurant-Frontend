import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isStaff, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-warm-orange text-on-warm-orange flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              restaurant
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isStaff) {
    return <Navigate to="/" replace />;
  }

  return children;
}

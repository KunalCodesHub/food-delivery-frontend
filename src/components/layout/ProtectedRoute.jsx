// src/components/layout/ProtectedRoute.jsx
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../utils/constants';
import PropTypes from 'prop-types';

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-velvet-wine flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg
            className="animate-spin h-10 w-10 text-impossible-red"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-blush-highlight uppercase tracking-[0.02em] text-sm font-medium">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-screen bg-velvet-wine flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-[103px] font-bold text-impossible-red leading-[0.75] tracking-[0.03em] uppercase">
            403
          </h1>
          <p className="mt-6 text-xl text-blush-highlight uppercase tracking-[0.02em] font-medium">
            Access Denied
          </p>
          <p className="mt-2 text-sm text-blush-highlight/60 tracking-[0.02em]">
            You do not have permission to view this page.
          </p>
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1.5 mt-8 px-6 py-3 bg-impossible-red text-bone-white rounded-[15px] text-sm font-medium uppercase tracking-[0.02em] hover:brightness-110 transition-all"
          >
            Go Home
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
};

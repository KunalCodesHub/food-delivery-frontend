// src/pages/Login.jsx
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoginForm } from '../components/auth/LoginForm';
import { ROUTES } from '../utils/constants';

export default function Login() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || ROUTES.HOME;

  if (isAuthenticated) {
    return <Navigate to={redirect} replace />;
  }

  return (
    <div className="min-h-screen bg-velvet-wine flex flex-col justify-center items-center px-4 py-12 page-enter select-none">
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Brand/Logo Header */}
        <h1 className="text-impossible-red font-bold text-[32px] sm:text-[40px] uppercase leading-none tracking-[0.06em] mb-2 text-center">
          IMPOSSIBLE EATS
        </h1>
        <p className="text-blush-highlight/60 text-xs uppercase tracking-[0.02em] mb-8 text-center">
          ◂ SATISFY YOUR CRAVINGS ▸
        </p>

        {/* Login Card */}
        <div className="w-full bg-burgundy-stage border border-butcher-black rounded-[12px] p-6 sm:p-8 flex flex-col">
          <h2 className="text-xl font-bold uppercase tracking-[0.02em] text-bone-white mb-6 text-center border-b border-butcher-black pb-3">
            LOG IN TO YOUR ACCOUNT
          </h2>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

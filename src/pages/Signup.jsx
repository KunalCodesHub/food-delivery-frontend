// src/pages/Signup.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SignupForm } from '../components/auth/SignupForm';
import { ROUTES } from '../utils/constants';

export default function Signup() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <div className="min-h-screen bg-velvet-wine flex flex-col justify-center items-center px-4 py-12 page-enter select-none">
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Brand Header */}
        <h1 className="text-impossible-red font-bold text-[32px] sm:text-[40px] uppercase leading-none tracking-[0.06em] mb-2 text-center">
          IMPOSSIBLE EATS
        </h1>
        <p className="text-blush-highlight/60 text-xs uppercase tracking-[0.02em] mb-8 text-center">
          ◂ JOIN THE FLAVOR REVOLUTION ▸
        </p>

        {/* Signup Card */}
        <div className="w-full bg-burgundy-stage border border-butcher-black rounded-[12px] p-6 sm:p-8 flex flex-col">
          <h2 className="text-xl font-bold uppercase tracking-[0.02em] text-bone-white mb-6 text-center border-b border-butcher-black pb-3">
            CREATE ACCOUNT
          </h2>
          <SignupForm />
        </div>
      </div>
    </div>
  );
}

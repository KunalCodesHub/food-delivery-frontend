// src/components/auth/LoginForm.jsx
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ROUTES } from '../../utils/constants';
import { isValidEmail } from '../../utils/helpers';

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || ROUTES.HOME;

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear errors when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');

    try {
      await login(formData.email, formData.password);
      navigate(redirect, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-sm select-none">
      <div className="space-y-4">
        {/* Email */}
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="ENTER YOUR EMAIL..."
          required
          disabled={submitting}
        />

        {/* Password */}
        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="ENTER YOUR PASSWORD..."
          required
          disabled={submitting}
        />
      </div>

      {/* API error */}
      {apiError && (
        <div className="bg-impossible-red/20 border border-impossible-red/30 text-impossible-red text-xs font-bold uppercase tracking-[0.02em] p-3 rounded-[12px]">
          {apiError}
        </div>
      )}

      {/* Actions */}
      <div className="pt-2 space-y-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
        >
          Login
        </Button>

        <p className="text-center text-xs tracking-[0.02em] text-blush-highlight/60 uppercase">
          Don't have an account?{' '}
          <Link
            to={ROUTES.SIGNUP}
            className="text-impossible-red font-bold hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </form>
  );
}

LoginForm.propTypes = {};

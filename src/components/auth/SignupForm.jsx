// src/components/auth/SignupForm.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ROUTES, ROLES } from '../../utils/constants';
import { isValidEmail, isValidPhone } from '../../utils/helpers';

export function SignupForm() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: ROLES.CUSTOMER,
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.role) {
      newErrors.role = 'Role is required';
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
      await signup(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        formData.role
      );
      navigate(ROUTES.HOME, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Signup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm select-none">
      {/* Name */}
      <Input
        label="Full Name"
        type="text"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        placeholder="ENTER YOUR FULL NAME..."
        required
        disabled={submitting}
      />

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

      {/* Phone */}
      <Input
        label="Phone Number"
        type="tel"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        error={errors.phone}
        placeholder="ENTER YOUR PHONE NUMBER..."
        required
        disabled={submitting}
      />

      {/* Role Selector */}
      <div className="w-full">
        <label
          htmlFor="role-select"
          className="block text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight mb-2"
        >
          ACCOUNT TYPE <span className="text-impossible-red ml-1">*</span>
        </label>
        <select
          id="role-select"
          name="role"
          value={formData.role}
          onChange={handleChange}
          disabled={submitting}
          className={`
            w-full bg-burgundy-stage border text-bone-white
            rounded-[12px] px-4 py-3 text-sm tracking-[0.02em]
            transition-all duration-200 cursor-pointer
            focus:outline-none focus:border-impossible-red focus:ring-1 focus:ring-impossible-red
            disabled:opacity-50 disabled:cursor-not-allowed
            ${errors.role ? 'border-impossible-red' : 'border-butcher-black'}
          `}
        >
          <option value={ROLES.CUSTOMER}>Customer</option>
          <option value={ROLES.RESTAURANT_OWNER}>Restaurant Owner</option>
          <option value={ROLES.DELIVERY_DRIVER}>Delivery Driver</option>
        </select>
        {errors.role && (
          <p className="mt-1.5 text-xs text-impossible-red tracking-[0.02em] uppercase">
            {errors.role}
          </p>
        )}
      </div>

      {/* Password */}
      <Input
        label="Password"
        type="password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        placeholder="ENTER PASSWORD (MIN. 6 CHARACTERS)..."
        required
        disabled={submitting}
      />

      {/* Confirm Password */}
      <Input
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        placeholder="CONFIRM YOUR PASSWORD..."
        required
        disabled={submitting}
      />

      {/* API Error */}
      {apiError && (
        <div className="bg-impossible-red/20 border border-impossible-red/30 text-impossible-red text-xs font-bold uppercase tracking-[0.02em] p-3 rounded-[12px]">
          {apiError}
        </div>
      )}

      {/* Submit / Link */}
      <div className="pt-2 space-y-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
        >
          Create Account
        </Button>

        <p className="text-center text-xs tracking-[0.02em] text-blush-highlight/60 uppercase">
          Already have an account?{' '}
          <Link
            to={ROUTES.LOGIN}
            className="text-impossible-red font-bold hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </form>
  );
}

SignupForm.propTypes = {};

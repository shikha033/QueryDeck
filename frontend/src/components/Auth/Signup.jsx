import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';
import {
  passwordChecks,
  validateEmail,
  validateName,
  validatePassword,
} from '../../utils/validators';
import AuthShell from './AuthShell';
import Input from '../Common/Input';
import Button from '../Common/Button';

const requirementLabels = [
  ['length', 'At least 8 characters'],
  ['upper', 'One uppercase letter'],
  ['lower', 'One lowercase letter'],
  ['number', 'One number'],
];

export default function Signup() {
  const { signup, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) return <Navigate to="/dashboard" replace />;

  const checks = passwordChecks(form.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmPassword:
        form.confirmPassword !== form.password ? 'Passwords do not match' : '',
    };
    setErrors(next);
    return Object.values(next).every((msg) => !msg);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success(`Welcome to QueryDeck, ${data.user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create your account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start designing schemas and building queries in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:text-secondary">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Shikha Sharma"
          icon={User}
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          disabled={submitting}
        />

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={Mail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting}
        />

        <div className="space-y-2">
          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a strong password"
            icon={Lock}
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            disabled={submitting}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 hover:bg-background hover:text-primary dark:text-white/50 dark:hover:bg-dark-border"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          {form.password && (
            <ul className="animate-fade-in grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-background/70 p-3 dark:bg-dark-bg/60">
              {requirementLabels.map(([key, label]) => (
                <li
                  key={key}
                  className={`flex items-center gap-1.5 text-xs transition-colors ${
                    checks[key] ? 'text-primary dark:text-secondary' : 'text-ink/50 dark:text-white/50'
                  }`}
                >
                  {checks[key] ? <Check size={14} /> : <X size={14} />}
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Input
          label="Confirm password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={Lock}
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          disabled={submitting}
        />

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>

        <p className="text-center text-xs text-ink/50 dark:text-white/50">
          By creating an account you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </AuthShell>
  );
}

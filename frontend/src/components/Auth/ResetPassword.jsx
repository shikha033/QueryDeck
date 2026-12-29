import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertCircle, Check, Eye, EyeOff, Lock, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { passwordChecks, validatePassword } from '../../utils/validators';
import AuthShell from './AuthShell';
import Input from '../Common/Input';
import Button from '../Common/Button';

const requirements = [
  ['length', 'At least 8 characters'],
  ['upper', 'One uppercase letter'],
  ['lower', 'One lowercase letter'],
  ['number', 'One number'],
];

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [linkError, setLinkError] = useState('');
  const checks = passwordChecks(form.password);

  const change = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {
      password: validatePassword(form.password),
      confirmPassword: form.confirmPassword !== form.password ? 'Passwords do not match' : '',
    };
    setErrors(next);
    if (next.password || next.confirmPassword) return;

    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { token, ...form });
      toast.success('Password updated. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Could not reset your password');
      // Expired or invalid links get their own screen; other errors stay on the form
      if (/invalid|expired/i.test(message)) setLinkError(message);
      else setErrors((er) => ({ ...er, password: message }));
    } finally {
      setSubmitting(false);
    }
  };

  if (linkError) {
    return (
      <AuthShell title="This link has expired" subtitle="Reset links work once and expire after 30 minutes.">
        <div className="animate-fade-up space-y-6 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <AlertCircle size={28} />
          </span>
          <p className="text-sm text-ink/70 dark:text-white/70">{linkError}</p>
          <Link to="/forgot-password">
            <Button fullWidth>Request a new link</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="space-y-2.5">
          <Input
            label="New password"
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a strong password"
            icon={Lock}
            value={form.password}
            onChange={change}
            error={errors.password}
            disabled={submitting}
            rightSlot={
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 hover:bg-primary/10 hover:text-primary dark:text-white/50"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          {form.password && (
            <ul className="animate-fade-in grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-background/70 p-3 dark:bg-dark-bg/60">
              {requirements.map(([key, label]) => (
                <li
                  key={key}
                  className={`flex items-center gap-1.5 text-xs ${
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
          label="Confirm new password"
          name="confirmPassword"
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={Lock}
          value={form.confirmPassword}
          onChange={change}
          error={errors.confirmPassword}
          disabled={submitting}
        />

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </AuthShell>
  );
}

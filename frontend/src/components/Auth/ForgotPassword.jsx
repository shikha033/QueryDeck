import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { validateEmail } from '../../utils/validators';
import AuthShell from './AuthShell';
import Input from '../Common/Input';
import Button from '../Common/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const message = validateEmail(email);
    setError(message);
    if (message) return;

    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSentTo(email.trim());
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send the reset link. Try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <AuthShell title="Check your email" subtitle="If an account exists, a reset link is on its way.">
        <div className="animate-fade-up space-y-6 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30">
            <MailCheck size={28} />
          </span>
          <p className="text-sm text-ink/70 dark:text-white/70">
            We sent instructions to <span className="font-semibold text-ink dark:text-white">{sentTo}</span>. The link expires in 30 minutes.
          </p>
          <p className="text-xs text-ink/50 dark:text-white/50">Nothing in your inbox? Check spam, or try a different address.</p>
          <div className="flex flex-col gap-2.5">
            <Button variant="secondary" fullWidth onClick={() => setSentTo('')}>
              Use a different email
            </Button>
            <Link to="/login" className="text-sm font-semibold text-primary hover:text-secondary dark:text-secondary">
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Enter your account email and we'll send you a link to reset your password."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-secondary dark:text-secondary">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          error={error}
          disabled={submitting}
        />
        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Sending link…' : 'Send reset link'}
        </Button>
      </form>
    </AuthShell>
  );
}

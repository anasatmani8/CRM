import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { signIn, type User } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { Button } from '../components/ui/Button';

interface Props {
  onSignedIn: (user: User) => void;
}

export function LoginPage({ onSignedIn }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      onSignedIn(await signIn(email, password));
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-5">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <h1 className="text-xl font-semibold tracking-tight">Sign in to CRM</h1>
        <p className="text-muted mt-1">Use the account of your organization.</p>
        <form
          className="bg-surface mt-6 grid gap-4 rounded-xl border p-5 shadow-sm"
          onSubmit={handleSubmit}
        >
          <label className="grid gap-1.5 font-medium">
            Email
            <input
              className="field font-normal"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="grid gap-1.5 font-medium">
            Password
            <input
              className="field font-normal"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && (
            <p
              className="bg-danger-soft text-danger rounded-md px-3 py-2"
              role="alert"
            >
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </motion.div>
    </main>
  );
}

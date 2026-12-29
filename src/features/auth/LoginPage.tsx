import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Cloud, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { saveShopProfile } from '../../db/database';
import { toUserErrorMessage } from '../../lib/supabase/errors';
import { authService } from '../../services';

export function LoginPage() {
  const { navigate } = useRouter();
  const { configured, refreshShops } = useAuth();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localShop, setLocalShop] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSupabaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await authService.login({ email, password });
      await refreshShops();
      navigate('/dashboard');
    } catch (err) {
      setError(toUserErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await authService.forgotPassword(email);
      setNotice('Password reset link sent! Please check your email inbox.');
    } catch (err) {
      setError(toUserErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLocalFallback = async (e: FormEvent) => {
    e.preventDefault();
    if (localShop.trim()) {
      const looksLikePhone = /^\d+$/.test(localShop.trim());
      await saveShopProfile(
        looksLikePhone ? { phone: localShop.trim() } : { name: localShop.trim() }
      );
    }
    navigate('/dashboard');
  };

  return (
    <main className="min-h-[80vh] bg-check-cream py-12 sm:py-16">
      <div className="mx-auto max-w-md px-4">
        <Button variant="secondary" size="sm" onClick={() => navigate('/')} className="mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Button>

        <Card tone="paper" className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <KiranaMascot className="h-20 w-20" mood="wink" />
            <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-dark">
              {mode === 'forgot' ? 'Reset password' : 'Welcome back!'}
            </h1>
            <p className="mt-1 text-sm font-semibold text-ink/75">
              {configured
                ? mode === 'forgot'
                  ? 'Enter your email to receive a reset link.'
                  : 'Sign in to your REFILLO account.'
                : 'Open your local REFILLO dukaan ledger on this device.'}
            </p>
          </div>

          {!configured ? (
            <form onSubmit={(e) => void handleLocalFallback(e)} className="mt-6 space-y-4">
              <div className="rounded-2xl border-2 border-ink bg-cream px-3.5 py-2.5 text-xs font-bold text-ink/80">
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="h-4 w-4 text-forest" />
                  Supabase env vars not set — running in local offline mode.
                </span>
              </div>

              <div>
                <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                  Mobile Number or Shop Name
                </label>
                <input
                  type="text"
                  required
                  value={localShop}
                  onChange={(e) => setLocalShop(e.target.value)}
                  placeholder="e.g. 9876543210 or Gupta Kirana"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Open My Dukaan <ArrowRight className="h-5 w-5" />
              </Button>
            </form>
          ) : mode === 'login' ? (
            <form onSubmit={(e) => void handleSupabaseLogin(e)} className="mt-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-red-100 px-3.5 py-2.5 text-xs font-bold text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="shop@example.com"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-display text-sm font-bold text-forest-dark">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setNotice('');
                      setMode('forgot');
                    }}
                    className="text-xs font-extrabold text-forest underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy}>
                {busy ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-5 w-5" />
              </Button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleForgot(e)} className="mt-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-red-100 px-3.5 py-2.5 text-xs font-bold text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
              {notice && (
                <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-3.5 py-2.5 text-xs font-bold text-ink">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {notice}
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                  Account Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="shop@example.com"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <Button type="submit" variant="forest" size="lg" className="w-full" disabled={busy}>
                {busy ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-center text-xs font-extrabold text-forest underline"
              >
                Back to Login
              </button>
            </form>
          )}

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-bold text-forest">
            <ShieldCheck className="h-4 w-4" />
            {configured ? 'Secured by Supabase Auth & RLS' : 'Stored locally on your device'}
          </div>

          <p className="mt-5 border-t-2 border-ink/10 pt-4 text-center text-sm font-semibold text-ink/80">
            New to REFILLO?{' '}
            <button
              onClick={() => navigate('/get-started')}
              className="font-display font-extrabold text-forest underline decoration-2 underline-offset-2"
            >
              Get Started Free
            </button>
          </p>
        </Card>
      </div>
    </main>
  );
}

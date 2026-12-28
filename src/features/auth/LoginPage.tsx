import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { saveShopProfile } from '../../db/database';

export function LoginPage() {
  const { navigate } = useRouter();
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (phone.trim()) {
      const looksLikePhone = /^\d+$/.test(phone.trim());
      await saveShopProfile(
        looksLikePhone ? { phone: phone.trim() } : { name: phone.trim() }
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
              Welcome back!
            </h1>
            <p className="mt-1 text-sm font-semibold text-ink/75">
              Open your local REFILLO dukaan ledger on this device.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                Mobile Number or Shop Name
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210 or Gupta Kirana"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Open My Dukaan <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-bold text-forest">
            <ShieldCheck className="h-4 w-4" /> Stored locally on your device — works offline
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

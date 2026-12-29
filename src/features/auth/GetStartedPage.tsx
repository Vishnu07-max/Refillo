import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { db, ensureSeeded } from '../../db/database';
import { toUserErrorMessage } from '../../lib/supabase/errors';
import { authService, shopService } from '../../services';
import type { AppLanguage, ShopType } from '../../types';

const SHOP_TYPES: { id: ShopType; label: string; hindi: string }[] = [
  { id: 'kirana', label: 'Kirana Store', hindi: 'किराना' },
  { id: 'chemist', label: 'Chemist / Medical', hindi: 'केमिस्ट' },
  { id: 'hardware', label: 'Hardware Shop', hindi: 'हार्डवेयर' },
  { id: 'stationery', label: 'Stationery Store', hindi: 'स्टेशनरी' },
];

export function GetStartedPage() {
  const { navigate } = useRouter();
  const { configured, refreshShops } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [shopType, setShopType] = useState<ShopType>('kirana');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [loadSample, setLoadSample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (configured) {
        const reg = await authService.register({
          email,
          password,
          fullName: ownerName.trim() || shopName.trim(),
          phone,
        });
        if (reg.session) {
          await shopService.createShop({
            name: shopName.trim(),
            ownerName: ownerName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            language,
          });
          await refreshShops();
        }
      }

      // Always keep local IndexedDB profile in sync for fast offline access
      await db.profile.clear();
      await db.profile.add({
        name: shopName.trim() || 'My Dukaan',
        ownerName: ownerName.trim(),
        shopType,
        phone: phone.trim(),
        language,
        deadStockDays: 30,
        createdAt: new Date().toISOString(),
      });
      if (loadSample) {
        await ensureSeeded();
      }
      navigate('/dashboard');
    } catch (err) {
      setError(toUserErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-[80vh] bg-check-cream py-12 sm:py-16">
      <div className="mx-auto max-w-xl px-4">
        <Button variant="secondary" size="sm" onClick={() => navigate('/')} className="mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Button>

        <Card tone="paper" className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-extrabold text-forest-dark">
                Set up your dukaan
              </h1>
              <p className="mt-1 text-sm font-semibold text-ink/75">
                {configured
                  ? 'Create your account and shop profile on Supabase.'
                  : 'Takes 20 seconds. Saved offline right on this device.'}
              </p>
            </div>
            <KiranaMascot className="h-16 w-16 shrink-0" mood="happy" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-red-100 px-3.5 py-2.5 text-xs font-bold text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {configured && (
              <div className="grid gap-3 rounded-2xl border-3 border-ink bg-cream/70 p-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-display text-xs font-extrabold uppercase text-forest-dark">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="shop@example.com"
                    className="w-full rounded-2xl border-3 border-ink bg-paper px-3.5 py-2.5 text-sm font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs font-extrabold uppercase text-forest-dark">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full rounded-2xl border-3 border-ink bg-paper px-3.5 py-2.5 text-sm font-semibold focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                Shop Name *
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Sharma Kirana Store"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                  Owner Name
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                Shop Address (optional)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Main Market, Sector 12"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-2 font-display text-sm font-bold text-forest-dark">Shop Type</p>
              <div className="grid grid-cols-2 gap-2.5">
                {SHOP_TYPES.map((t) => {
                  const active = shopType === t.id;
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setShopType(t.id)}
                      className={`flex items-center justify-between rounded-2xl border-3 border-ink px-4 py-3 text-left transition-all ${
                        active ? 'bg-mustard shadow-retro-sm' : 'bg-cream hover:bg-cream-dark'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-extrabold text-ink">{t.label}</p>
                        <p className="text-[11px] font-bold text-forest">{t.hindi}</p>
                      </div>
                      {active && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-forest text-paper">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 font-display text-sm font-bold text-forest-dark">
                Preferred Language
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['en', 'hi'] as AppLanguage[]).map((code) => (
                  <button
                    type="button"
                    key={code}
                    onClick={() => setLanguage(code)}
                    className={`rounded-full border-3 border-ink py-2.5 font-display text-sm font-extrabold ${
                      language === code ? 'bg-mint shadow-retro-sm' : 'bg-cream hover:bg-cream-dark'
                    }`}
                  >
                    {code === 'en' ? 'English' : 'हिन्दी (Hindi)'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-3 border-ink bg-cream px-4 py-3">
              <input
                type="checkbox"
                checked={loadSample}
                onChange={(e) => setLoadSample(e.target.checked)}
                className="h-5 w-5 accent-forest"
              />
              <span className="text-sm font-bold text-ink">
                Load 10 sample Kirana items (leave unchecked to start empty)
              </span>
            </label>

            <Button type="submit" variant="forest" size="lg" className="w-full" disabled={busy}>
              {busy ? 'Creating...' : 'Start Managing Stock'} <ArrowRight className="h-5 w-5" />
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}

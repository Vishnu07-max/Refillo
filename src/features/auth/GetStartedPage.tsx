import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { db, ensureSeeded } from '../../db/database';
import type { AppLanguage, ShopType } from '../../types';

const SHOP_TYPES: { id: ShopType; label: string; hindi: string }[] = [
  { id: 'kirana', label: 'Kirana Store', hindi: 'किराना' },
  { id: 'chemist', label: 'Chemist / Medical', hindi: 'केमिस्ट' },
  { id: 'hardware', label: 'Hardware Shop', hindi: 'हार्डवेयर' },
  { id: 'stationery', label: 'Stationery Store', hindi: 'स्टेशनरी' },
];

export function GetStartedPage() {
  const { navigate } = useRouter();
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [shopType, setShopType] = useState<ShopType>('kirana');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [loadSample, setLoadSample] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await db.profile.clear();
    await db.profile.add({
      name: shopName.trim() || 'My Dukaan',
      ownerName: ownerName.trim(),
      shopType,
      phone: '',
      language,
      deadStockDays: 30,
      createdAt: new Date().toISOString(),
    });
    if (loadSample) {
      await ensureSeeded();
    }
    navigate('/dashboard');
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
                Takes 20 seconds. Saved offline right on this device.
              </p>
            </div>
            <KiranaMascot className="h-16 w-16 shrink-0" mood="happy" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                Shop Name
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

            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-forest-dark">
                Owner Name (optional)
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Rajesh Sharma"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-base font-semibold text-ink placeholder:text-ink/45 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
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

            <Button type="submit" variant="forest" size="lg" className="w-full">
              Start Managing Stock <ArrowRight className="h-5 w-5" />
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}

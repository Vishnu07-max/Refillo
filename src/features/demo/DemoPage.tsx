import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  Languages,
  Minus,
  Plus,
  RotateCcw,
  TrendingDown,
  WifiOff,
} from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { db, ensureSeeded, recordQuickSale, restockItem, SAMPLE_PRODUCTS } from '../../db/database';
import type { AppLanguage } from '../../types';

type FilterTab = 'all' | 'low' | 'dead';

export function DemoPage() {
  const { navigate } = useRouter();
  const [lang, setLang] = useState<AppLanguage>('en');
  const [filter, setFilter] = useState<FilterTab>('all');

  useEffect(() => {
    void ensureSeeded();
  }, []);

  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const salesCount = useLiveQuery(() => db.sales.count(), []) ?? 0;

  const lowStock = products.filter((p) => p.stock <= p.reorderLevel);
  const deadStock = products.filter((p) => p.daysSinceLastSale >= 30);

  const visible =
    filter === 'low' ? lowStock : filter === 'dead' ? deadStock : products;

  const resetDemo = async () => {
    await db.transaction('rw', db.products, db.sales, async () => {
      await db.products.clear();
      await db.sales.clear();
      await db.products.bulkAdd(SAMPLE_PRODUCTS);
    });
  };

  return (
    <main className="min-h-[80vh] bg-check-cream py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
          <div className="flex items-center gap-2">
            <Badge tone="mint">
              <WifiOff className="h-3.5 w-3.5" /> Offline IndexedDB
            </Badge>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            >
              <Languages className="h-4 w-4" /> {lang === 'en' ? 'हिन्दी' : 'English'}
            </Button>
          </div>
        </div>

        {/* Live Forest Green Summary Card */}
        <Card tone="forest" className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-mint">
                {lang === 'en' ? 'Interactive Demo • Local Browser DB' : 'लाइव डेमो • फ़ोन पर सेव'}
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
                {lang === 'en' ? 'Namaste! Sharma Kirana' : 'नमस्ते! शर्मा किराना'}
              </h1>
            </div>
            <KiranaMascot className="h-16 w-16 sm:h-20 sm:w-20" mood="happy" />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            <button
              onClick={() => setFilter('all')}
              className="rounded-2xl border-3 border-ink bg-mint p-4 text-center text-ink transition-transform hover:-translate-y-0.5"
            >
              <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                {salesCount}
              </p>
              <p className="mt-0.5 text-xs font-extrabold">
                {lang === 'en' ? 'Sales recorded' : 'दर्ज बिक्री'}
              </p>
            </button>
            <button
              onClick={() => setFilter('low')}
              className="rounded-2xl border-4 border-awning bg-mustard p-4 text-center text-ink transition-transform hover:-translate-y-0.5"
            >
              <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                {lowStock.length}
              </p>
              <p className="mt-0.5 text-xs font-extrabold">
                {lang === 'en' ? 'Low Stock' : 'कम स्टॉक'}
              </p>
            </button>
            <button
              onClick={() => setFilter('dead')}
              className="rounded-2xl border-3 border-ink bg-paper p-4 text-center text-ink transition-transform hover:-translate-y-0.5"
            >
              <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                {deadStock.length}
              </p>
              <p className="mt-0.5 text-xs font-extrabold">
                {lang === 'en' ? 'No Movement' : 'धीमा माल'}
              </p>
            </button>
          </div>
        </Card>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-full border-3 border-ink px-4 py-1.5 font-display text-sm font-bold ${
                filter === 'all' ? 'bg-forest text-paper shadow-retro-sm' : 'bg-paper text-ink'
              }`}
            >
              {lang === 'en' ? `All (${products.length})` : `सभी (${products.length})`}
            </button>
            <button
              onClick={() => setFilter('low')}
              className={`rounded-full border-3 border-ink px-4 py-1.5 font-display text-sm font-bold ${
                filter === 'low' ? 'bg-mustard text-ink shadow-retro-sm' : 'bg-paper text-ink'
              }`}
            >
              {lang === 'en' ? `Low (${lowStock.length})` : `कम (${lowStock.length})`}
            </button>
            <button
              onClick={() => setFilter('dead')}
              className={`rounded-full border-3 border-ink px-4 py-1.5 font-display text-sm font-bold ${
                filter === 'dead' ? 'bg-awning-soft text-ink shadow-retro-sm' : 'bg-paper text-ink'
              }`}
            >
              {lang === 'en' ? `Dead Stock (${deadStock.length})` : `धीमा (${deadStock.length})`}
            </button>
          </div>

          <Button variant="secondary" size="sm" onClick={() => void resetDemo()}>
            <RotateCcw className="h-4 w-4" /> {lang === 'en' ? 'Reset Demo' : 'रीसेट'}
          </Button>
        </div>

        {/* Product List */}
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {visible.map((item) => {
            const isLow = item.stock <= item.reorderLevel;
            const isDead = item.daysSinceLastSale >= 30;
            return (
              <Card
                key={item.id}
                tone={isLow ? 'mustard' : 'paper'}
                className="flex flex-col justify-between gap-4 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-forest-dark">
                      {lang === 'en' ? item.name : item.hindiName}
                    </h3>
                    <p className="text-xs font-bold text-ink/70">
                      {item.category} • ₹{item.price}/{item.unit}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-2xl font-extrabold tabular-nums text-ink">
                      {item.stock}
                    </p>
                    <p className="text-[11px] font-extrabold text-ink/70">{item.unit} left</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {isLow && (
                      <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                        <AlertTriangle className="h-3 w-3 text-awning" />
                        {lang === 'en' ? 'Refill Soon' : 'कम स्टॉक'}
                      </span>
                    )}
                    {isDead && (
                      <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-awning-soft px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                        <TrendingDown className="h-3 w-3" />
                        {item.daysSinceLastSale}d slow
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={item.stock === 0}
                      onClick={() => item.id && void recordQuickSale(item.id, 1)}
                    >
                      <Minus className="h-3.5 w-3.5" /> {lang === 'en' ? 'Sale' : 'बेचा'}
                    </Button>
                    <Button
                      variant="forest"
                      size="sm"
                      onClick={() => item.id && void restockItem(item.id, 5)}
                    >
                      <Plus className="h-3.5 w-3.5" /> 5
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </main>
  );
}

import { useMemo, useState } from 'react';
import { CalendarOff, IndianRupee, Pencil, ShoppingCart, TrendingDown } from 'lucide-react';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { saveShopProfile } from '../../db/database';
import type { AppLanguage, ProductItem, SaleRecord } from '../../types';
import { ProductFormModal } from '../stock/ProductFormModal';

interface DeadStockViewProps {
  lang: AppLanguage;
  products: ProductItem[];
  sales: SaleRecord[];
  deadStockDays: number;
  onGoToSale: () => void;
}

const PERIOD_OPTIONS = [30, 60, 90] as const;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

interface DeadStockRow {
  product: ProductItem;
  lastSaleDate: string | null;
  daysInactive: number;
  moneyInvested: number | null;
}

export function DeadStockView({
  lang,
  products,
  sales,
  deadStockDays,
  onGoToSale,
}: DeadStockViewProps) {
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  // Map productId -> latest sale ISO timestamp from real sales history
  const lastSaleMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const sale of sales) {
      const ts = sale.createdAt;
      if (sale.items && sale.items.length > 0) {
        for (const line of sale.items) {
          const prev = map.get(line.productId);
          if (!prev || ts > prev) map.set(line.productId, ts);
        }
      } else {
        const prev = map.get(sale.productId);
        if (!prev || ts > prev) map.set(sale.productId, ts);
      }
    }
    return map;
  }, [sales]);

  const rows = useMemo<DeadStockRow[]>(() => {
    const now = Date.now();
    return products
      .filter((p) => p.stock > 0)
      .map((product) => {
        const lastSaleDate =
          product.id !== undefined ? (lastSaleMap.get(product.id) ?? null) : null;

        let daysInactive: number;
        if (lastSaleDate) {
          const diff = now - new Date(lastSaleDate).getTime();
          daysInactive = Math.max(0, Math.floor(diff / MS_PER_DAY));
        } else {
          // No recorded sale in DB — use tracked inactivity days
          daysInactive = product.daysSinceLastSale;
        }

        const moneyInvested =
          product.purchasePrice !== undefined ? product.purchasePrice * product.stock : null;

        return { product, lastSaleDate, daysInactive, moneyInvested };
      })
      .filter((row) => row.daysInactive >= deadStockDays)
      .sort((a, b) => b.daysInactive - a.daysInactive);
  }, [products, lastSaleMap, deadStockDays]);

  const totalInvested = useMemo(
    () => rows.reduce((sum, r) => sum + (r.moneyInvested ?? 0), 0),
    [rows]
  );
  const missingCostCount = rows.filter((r) => r.moneyInvested === null).length;

  const setPeriod = async (days: number) => {
    await saveShopProfile({ deadStockDays: days });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'No Movement' : 'नहीं बिका'}
          </h1>
          <p className="mt-1 font-display text-base font-bold text-forest">
            {lang === 'en'
              ? 'Yeh samaan kaafi din se nahi bika.'
              : 'यह सामान काफ़ी दिन से नहीं बिका।'}
          </p>
        </div>

        {/* Configurable Period Pills: 30 / 60 / 90 days */}
        <div className="flex flex-wrap items-center gap-2">
          {PERIOD_OPTIONS.map((days) => {
            const active = deadStockDays === days;
            return (
              <button
                key={days}
                onClick={() => void setPeriod(days)}
                className={`rounded-full border-3 border-ink px-4 py-2 font-display text-sm font-extrabold transition-all ${
                  active
                    ? 'bg-mustard text-ink shadow-retro-sm'
                    : 'bg-paper text-ink hover:bg-cream'
                }`}
              >
                {days} {lang === 'en' ? 'days' : 'दिन'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simple Summary Card */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card tone="forest" className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-mint">
              {lang === 'en' ? `Not sold in ${deadStockDays}+ days` : `${deadStockDays}+ दिन से नहीं बिका`}
            </p>
            <p className="mt-1 font-display text-4xl font-extrabold tabular-nums text-paper">
              {rows.length}{' '}
              <span className="text-lg font-bold text-cream/85">
                {lang === 'en' ? (rows.length === 1 ? 'item' : 'items') : 'सामान'}
              </span>
            </p>
          </div>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-3 border-ink bg-mustard text-ink">
            <TrendingDown className="h-7 w-7" strokeWidth={2.5} />
          </span>
        </Card>

        <Card tone="mustard" className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink/75">
              {lang === 'en' ? 'Approx. Money Invested' : 'फँसा हुआ पैसा (अनुमानित)'}
            </p>
            <p className="mt-1 font-display text-4xl font-extrabold tabular-nums text-ink">
              ₹{Math.round(totalInvested).toLocaleString('en-IN')}
            </p>
            {missingCostCount > 0 && (
              <p className="mt-0.5 text-[11px] font-bold text-ink/75">
                {lang === 'en'
                  ? `${missingCostCount} item(s) missing purchase price`
                  : `${missingCostCount} सामान में ख़रीद दाम नहीं है`}
              </p>
            )}
          </div>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-3 border-ink bg-paper text-forest-dark">
            <IndianRupee className="h-7 w-7" strokeWidth={2.5} />
          </span>
        </Card>
      </div>

      {/* Simple List */}
      {rows.length === 0 ? (
        <Card tone="paper" className="p-10 text-center">
          <KiranaMascot mood="happy" className="mx-auto h-20 w-20" />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'Every item is moving well!' : 'सारा सामान अच्छे से बिक रहा है!'}
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? `No unsold stock older than ${deadStockDays} days.`
              : `${deadStockDays} दिन से ज़्यादा रुका हुआ कोई सामान नहीं है।`}
          </p>
        </Card>
      ) : (
        <Card tone="paper" className="overflow-hidden">
          <div className="border-b-3 border-ink bg-cream px-5 py-3">
            <p className="font-display text-sm font-extrabold text-forest-dark">
              {lang === 'en'
                ? 'Simple Action: Give a small offer or move these items to the front shelf.'
                : 'आसान उपाय: थोड़ा ऑफर दें या इन सामानों को आगे की शेल्फ पर रखें।'}
            </p>
          </div>

          <div className="divide-y-2 divide-ink/10">
            {rows.map(({ product, lastSaleDate, daysInactive, moneyInvested }) => (
              <div
                key={product.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-awning-soft px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-ink">
                      <CalendarOff className="h-3 w-3" />
                      {daysInactive} {lang === 'en' ? 'days not moved' : 'दिन से नहीं बिका'}
                    </span>
                    <span className="rounded-lg bg-cream px-2 py-0.5 text-[11px] font-bold text-ink/70">
                      {lastSaleDate
                        ? `${lang === 'en' ? 'Last sale:' : 'आख़िरी बिक्री:'} ${new Date(
                            lastSaleDate
                          ).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}`
                        : lang === 'en'
                          ? 'No sale recorded'
                          : 'कोई बिक्री दर्ज नहीं'}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-extrabold text-forest-dark">
                    {lang === 'en' ? product.name : product.hindiName}
                  </h3>

                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold tabular-nums text-ink/75">
                    <span>
                      {lang === 'en' ? 'Available:' : 'बचा हुआ:'}{' '}
                      <strong>
                        {product.stock} {product.unit}
                      </strong>
                    </span>
                    <span>
                      {lang === 'en' ? 'Purchase price:' : 'ख़रीद दाम:'}{' '}
                      <strong>
                        {product.purchasePrice !== undefined
                          ? `₹${product.purchasePrice}/${product.unit}`
                          : lang === 'en'
                            ? 'Not set'
                            : 'सेट नहीं'}
                      </strong>
                    </span>
                    <span>
                      {lang === 'en' ? 'Money invested:' : 'लगा पैसा:'}{' '}
                      <strong className="text-forest-dark">
                        {moneyInvested !== null
                          ? `₹${Math.round(moneyInvested).toLocaleString('en-IN')}`
                          : '—'}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditingProduct(product)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {lang === 'en' ? 'Edit Cost' : 'दाम बदलें'}
                  </Button>
                  <Button variant="primary" size="sm" onClick={onGoToSale}>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {lang === 'en' ? 'Sell Now' : 'बेचें'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <ProductFormModal
        open={Boolean(editingProduct)}
        lang={lang}
        initialProduct={editingProduct}
        onClose={() => setEditingProduct(null)}
      />
    </div>
  );
}

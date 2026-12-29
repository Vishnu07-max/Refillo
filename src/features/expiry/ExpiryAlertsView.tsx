import { useMemo, useState } from 'react';
import { CalendarClock, Pencil, SlidersHorizontal } from 'lucide-react';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import type { AppLanguage, ProductItem } from '../../types';
import { ProductFormModal } from '../stock/ProductFormModal';
import { StockAdjustModal } from '../stock/StockAdjustModal';
import { buildExpiryAlertList } from './expiryUtils';

interface ExpiryAlertsViewProps {
  lang: AppLanguage;
  products: ProductItem[];
}

type FilterBucket = 'all' | 'expired' | '7days' | '30days';

export function ExpiryAlertsView({ lang, products }: ExpiryAlertsViewProps) {
  const [filter, setFilter] = useState<FilterBucket>('all');
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [adjusting, setAdjusting] = useState<ProductItem | null>(null);

  const allAlerts = useMemo(() => buildExpiryAlertList(products), [products]);

  const expiredCount = allAlerts.filter((e) => e.bucket === 'expired').length;
  const weekCount = allAlerts.filter((e) => e.bucket === '7days').length;
  const monthCount = allAlerts.filter((e) => e.bucket === '30days').length;

  const visible =
    filter === 'all' ? allAlerts : allAlerts.filter((e) => e.bucket === filter);

  const formatDaysLabel = (daysLeft: number) => {
    if (daysLeft < 0) {
      const ago = Math.abs(daysLeft);
      return lang === 'en'
        ? `Expired ${ago} ${ago === 1 ? 'day' : 'days'} ago`
        : `${ago} दिन पहले एक्सपायर`;
    }
    if (daysLeft === 0) {
      return lang === 'en' ? 'Expires today' : 'आज एक्सपायर होगा';
    }
    return lang === 'en'
      ? `Expires in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`
      : `${daysLeft} दिन में एक्सपायर`;
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-forest-dark">
          {lang === 'en' ? 'Expiry Alerts' : 'एक्सपायरी अलर्ट'}
        </h1>
        <p className="mt-1 text-sm font-semibold text-ink/70">
          {lang === 'en'
            ? 'Only products with an optional expiry date appear here (using local dates).'
            : 'जिन सामानों में एक्सपायरी तारीख डाली गई है, वे यहाँ दिखते हैं।'}
        </p>
      </div>

      {/* 3 Bucket Filter Cards */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => setFilter((f) => (f === 'expired' ? 'all' : 'expired'))}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filter === 'expired' ? 'bg-red-600 text-white shadow-retro' : 'bg-red-50 text-red-900'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {expiredCount}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide">
            {lang === 'en' ? 'Expired' : 'एक्सपायर'}
          </p>
        </button>

        <button
          onClick={() => setFilter((f) => (f === '7days' ? 'all' : '7days'))}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filter === '7days'
              ? 'bg-awning text-paper shadow-retro'
              : 'bg-awning-soft text-ink'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {weekCount}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide">
            {lang === 'en' ? 'Within 7 days' : '7 दिन के अंदर'}
          </p>
        </button>

        <button
          onClick={() => setFilter((f) => (f === '30days' ? 'all' : '30days'))}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filter === '30days' ? 'bg-mustard text-ink shadow-retro' : 'bg-cream text-ink'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {monthCount}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide">
            {lang === 'en' ? 'Within 30 days' : '30 दिन के अंदर'}
          </p>
        </button>
      </div>

      {/* Alert List */}
      {visible.length === 0 ? (
        <Card tone="paper" className="p-10 text-center">
          <KiranaMascot mood="happy" className="mx-auto h-20 w-20" />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
            {lang === 'en'
              ? 'No expiry alerts right now!'
              : 'अभी कोई एक्सपायरी अलर्ट नहीं है!'}
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? 'Add an optional expiry date when adding medicines or packaged food.'
              : 'दवाइयों या पैकेट सामान में एक्सपायरी तारीख जोड़कर समय पर अलर्ट पाएं।'}
          </p>
        </Card>
      ) : (
        <Card tone="paper" className="overflow-hidden">
          <div className="flex items-center justify-between border-b-3 border-ink bg-cream px-5 py-3">
            <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold text-forest-dark">
              <CalendarClock className="h-4 w-4 text-awning" strokeWidth={2.5} />
              {visible.length}{' '}
              {lang === 'en'
                ? visible.length === 1
                  ? 'item needs attention'
                  : 'items need attention'
                : 'सामान पर ध्यान दें'}
            </span>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="text-xs font-extrabold text-forest underline"
              >
                {lang === 'en' ? 'Show all' : 'सभी देखें'}
              </button>
            )}
          </div>

          <div className="divide-y-2 divide-ink/10">
            {visible.map(({ product, bucket, daysLeft, localDate }) => {
              const badgeCls =
                bucket === 'expired'
                  ? 'bg-red-600 text-white'
                  : bucket === '7days'
                    ? 'bg-awning text-paper'
                    : 'bg-mustard text-ink';

              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-flex rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${badgeCls}`}
                    >
                      {formatDaysLabel(daysLeft)}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-extrabold text-forest-dark">
                      {lang === 'en' ? product.name : product.hindiName}
                    </h3>
                    <p className="text-xs font-bold tabular-nums text-ink/70">
                      {lang === 'en' ? 'Expiry:' : 'एक्सपायरी:'}{' '}
                      <strong>
                        {localDate.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </strong>{' '}
                      • {lang === 'en' ? 'Available:' : 'बचा हुआ:'} {product.stock}{' '}
                      {product.unit}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditing(product)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {lang === 'en' ? 'Edit Date' : 'तारीख बदलें'}
                    </Button>
                    <Button
                      variant="mint"
                      size="sm"
                      onClick={() => setAdjusting(product)}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      {lang === 'en' ? 'Update Stock' : 'स्टॉक बदलें'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <ProductFormModal
        open={Boolean(editing)}
        lang={lang}
        initialProduct={editing}
        onClose={() => setEditing(null)}
      />
      <StockAdjustModal
        open={Boolean(adjusting)}
        lang={lang}
        product={adjusting}
        onClose={() => setAdjusting(null)}
      />
    </div>
  );
}

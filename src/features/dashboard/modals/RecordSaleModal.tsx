import { useState, type FormEvent } from 'react';
import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { recordQuickSale } from '../../../db/database';
import type { AppLanguage, ProductItem } from '../../../types';

interface RecordSaleModalProps {
  open: boolean;
  lang: AppLanguage;
  products: ProductItem[];
  onClose: () => void;
}

export function RecordSaleModal({ open, lang, products, onClose }: RecordSaleModalProps) {
  const available = products.filter((p) => p.stock > 0);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [qty, setQty] = useState(1);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const activeProduct =
    available.find((p) => p.id === selectedId) ?? available[0] ?? null;
  const maxQty = activeProduct?.stock ?? 1;
  const safeQty = Math.min(Math.max(1, qty), maxQty);
  const total = activeProduct ? activeProduct.price * safeQty : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeProduct?.id) return;
    setSaving(true);
    try {
      await recordQuickSale(activeProduct.id, safeQty);
      setQty(1);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        <div className="flex items-center justify-between border-b-3 border-ink/15 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-3 border-ink bg-mustard">
              <ShoppingCart className="h-5 w-5 text-ink" strokeWidth={2.5} />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-forest-dark">
              {lang === 'en' ? 'Record Sale' : 'सेल दर्ज करें'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream hover:bg-mustard"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        {available.length === 0 ? (
          <div className="py-8 text-center">
            <p className="font-display text-lg font-extrabold text-forest-dark">
              {lang === 'en' ? 'No in-stock items yet!' : 'स्टॉक में कोई सामान नहीं है!'}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink/70">
              {lang === 'en'
                ? 'Add a product or restock an item first.'
                : 'पहले सामान जोड़ें या रीस्टॉक करें।'}
            </p>
            <Button variant="secondary" className="mt-5" onClick={onClose}>
              {lang === 'en' ? 'Close' : 'बंद करें'}
            </Button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Select Product' : 'सामान चुनें'}
              </label>
              <select
                value={activeProduct?.id ?? ''}
                onChange={(e) => {
                  setSelectedId(Number(e.target.value));
                  setQty(1);
                }}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-3 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
              >
                {available.map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === 'en' ? p.name : p.hindiName} — ₹{p.price} ({p.stock} {p.unit} left)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between rounded-2xl border-3 border-ink bg-cream p-3.5">
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                  {lang === 'en' ? 'Quantity' : 'मात्रा'}
                </p>
                <p className="text-xs font-bold text-ink/60">
                  {lang === 'en' ? `Max: ${maxQty}` : `अधिकतम: ${maxQty}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-ink bg-paper shadow-retro-sm active:translate-y-0.5"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" strokeWidth={3} />
                </button>
                <span className="w-8 text-center font-display text-2xl font-extrabold tabular-nums">
                  {safeQty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-ink bg-mustard shadow-retro-sm active:translate-y-0.5"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" strokeWidth={3} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border-3 border-ink bg-check-forest px-4 py-3.5 text-paper">
              <span className="font-display text-sm font-bold text-mint">
                {lang === 'en' ? 'Total Bill' : 'कुल रकम'}
              </span>
              <span className="font-display text-3xl font-extrabold tabular-nums text-mustard">
                ₹{total}
              </span>
            </div>

            <div className="flex gap-3 pt-1">
              <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
                {lang === 'en' ? 'Cancel' : 'रद्द करें'}
              </Button>
              <Button type="submit" variant="primary" className="flex-1" disabled={saving}>
                {saving
                  ? lang === 'en'
                    ? 'Saving...'
                    : 'दर्ज हो रहा...'
                  : lang === 'en'
                    ? 'Complete Sale'
                    : 'बिक्री पक्की करें'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

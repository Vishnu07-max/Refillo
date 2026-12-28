import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, PackagePlus, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { adjustStock } from '../../db/database';
import type { AppLanguage, ProductItem } from '../../types';

type AdjustMode = 'in' | 'damage' | 'correct';

interface StockAdjustModalProps {
  open: boolean;
  lang: AppLanguage;
  product: ProductItem | null;
  onClose: () => void;
}

export function StockAdjustModal({ open, lang, product, onClose }: StockAdjustModalProps) {
  const [mode, setMode] = useState<AdjustMode>('in');
  const [amount, setAmount] = useState('5');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !product) return;
    setMode('in');
    setAmount('5');
    setNote('');
  }, [open, product]);

  if (!open || !product) return null;

  const num = Math.max(0, Number(amount) || 0);
  const previewNext =
    mode === 'in'
      ? product.stock + num
      : mode === 'damage'
        ? Math.max(0, product.stock - num)
        : num;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product.id) return;
    setSaving(true);
    try {
      await adjustStock(product.id, mode, num, note);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        <div className="flex items-center justify-between border-b-3 border-ink/15 pb-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-forest-dark">
              {lang === 'en' ? 'Update Stock' : 'स्टॉक बदलें'}
            </h2>
            <p className="text-xs font-bold text-ink/70">
              {lang === 'en' ? product.name : product.hindiName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border-3 border-ink bg-cream hover:bg-mustard"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        {/* 3 Clear Mode Choices */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('in');
              setAmount('5');
            }}
            className={`flex flex-col items-center rounded-2xl border-3 border-ink p-3 text-center transition-all ${
              mode === 'in' ? 'bg-mint shadow-retro-sm' : 'bg-cream hover:bg-cream-dark'
            }`}
          >
            <PackagePlus className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-1 text-[11px] font-extrabold leading-tight">
              {lang === 'en' ? 'Add Incoming' : 'नया आया'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('damage');
              setAmount('1');
            }}
            className={`flex flex-col items-center rounded-2xl border-3 border-ink p-3 text-center transition-all ${
              mode === 'damage' ? 'bg-awning-soft shadow-retro-sm' : 'bg-cream hover:bg-cream-dark'
            }`}
          >
            <Trash2 className="h-5 w-5 text-awning" strokeWidth={2.5} />
            <span className="mt-1 text-[11px] font-extrabold leading-tight">
              {lang === 'en' ? 'Damaged' : 'ख़राब/टूटा'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('correct');
              setAmount(String(product.stock));
            }}
            className={`flex flex-col items-center rounded-2xl border-3 border-ink p-3 text-center transition-all ${
              mode === 'correct' ? 'bg-mustard shadow-retro-sm' : 'bg-cream hover:bg-cream-dark'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-1 text-[11px] font-extrabold leading-tight">
              {lang === 'en' ? 'Fix Count' : 'सही गिनती'}
            </span>
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block font-display text-sm font-extrabold text-forest-dark">
              {mode === 'in'
                ? lang === 'en'
                  ? `How many ${product.unit} arrived?`
                  : `कितना ${product.unit} नया आया?`
                : mode === 'damage'
                  ? lang === 'en'
                    ? `How many ${product.unit} damaged?`
                    : `कितना ${product.unit} ख़राब हुआ?`
                  : lang === 'en'
                    ? `Exact ${product.unit} on shelf now`
                    : `अभी दुकान में सही गिनती (${product.unit})`}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3.5 text-2xl font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
            />
          </div>

          {/* Live Old → New Preview */}
          <div className="flex items-center justify-center gap-4 rounded-2xl border-3 border-ink bg-check-forest px-4 py-3.5 text-paper">
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase text-mint">
                {lang === 'en' ? 'Before' : 'पहले'}
              </p>
              <p className="font-display text-2xl font-extrabold tabular-nums">{product.stock}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-mustard" strokeWidth={3} />
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase text-mustard">
                {lang === 'en' ? 'After' : 'अब'}
              </p>
              <p className="font-display text-2xl font-extrabold tabular-nums text-mustard">
                {previewNext}
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-ink/75">
              {lang === 'en' ? 'Note (optional)' : 'नोट (वैकल्पिक)'}
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                mode === 'in'
                  ? 'e.g. Distributor delivery'
                  : mode === 'damage'
                    ? 'e.g. Torn packet / expired'
                    : 'e.g. Evening shelf count'
              }
              className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-bold text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              {lang === 'en' ? 'Cancel' : 'रद्द करें'}
            </Button>
            <Button type="submit" variant="forest" className="flex-1" disabled={saving}>
              {saving
                ? lang === 'en'
                  ? 'Updating...'
                  : 'अपडेट हो रहा...'
                : lang === 'en'
                  ? 'Save Stock'
                  : 'अपडेट करें'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

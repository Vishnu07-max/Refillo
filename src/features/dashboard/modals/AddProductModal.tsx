import { useState, type FormEvent } from 'react';
import { PackagePlus, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { addProduct } from '../../../db/database';
import type { AppLanguage } from '../../../types';

interface AddProductModalProps {
  open: boolean;
  lang: AppLanguage;
  onClose: () => void;
}

const UNITS = ['pkt', 'bag', 'kg', 'g', 'btl', 'L', 'pcs', 'strip', 'box', 'jar', 'dozen'];
const CATEGORIES = [
  'Atta & Grains',
  'Essentials',
  'Oils',
  'Snacks',
  'Beverages',
  'Breakfast',
  'Wellness',
  'Medicine',
  'Hardware',
  'Stationery',
];

export function AddProductModal({ open, lang, onClose }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [unit, setUnit] = useState('pkt');
  const [stock, setStock] = useState('10');
  const [reorderLevel, setReorderLevel] = useState('5');
  const [price, setPrice] = useState('');
  const [daysSinceLastSale, setDaysSinceLastSale] = useState('0');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await addProduct({
        name: name.trim(),
        hindiName: hindiName.trim() || name.trim(),
        category,
        unit,
        stock: Math.max(0, Number(stock) || 0),
        reorderLevel: Math.max(0, Number(reorderLevel) || 0),
        price: Math.max(0, Number(price) || 0),
        daysSinceLastSale: Math.max(0, Number(daysSinceLastSale) || 0),
      });
      setName('');
      setHindiName('');
      setStock('10');
      setReorderLevel('5');
      setPrice('');
      setDaysSinceLastSale('0');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        <div className="flex items-center justify-between border-b-3 border-ink/15 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-3 border-ink bg-mint">
              <PackagePlus className="h-5 w-5 text-ink" strokeWidth={2.5} />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-forest-dark">
              {lang === 'en' ? 'Add Product' : 'नया सामान जोड़ें'}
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

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Product Name *' : 'सामान का नाम *'}
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amul Butter 100g"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-2.5 text-sm font-bold text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Hindi Name (optional)' : 'हिन्दी नाम (वैकल्पिक)'}
              </label>
              <input
                value={hindiName}
                onChange={(e) => setHindiName(e.target.value)}
                placeholder="उदा. अमूल मक्खन"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-2.5 text-sm font-bold text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Category' : 'कैटेगरी'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-2.5 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Unit' : 'इकाई'}
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-2.5 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Stock *' : 'मात्रा *'}
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-2.5 text-sm font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Alert At' : 'अलर्ट सीमा'}
              </label>
              <input
                type="number"
                min="0"
                required
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-2.5 text-sm font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Price (₹) *' : 'दाम (₹) *'}
              </label>
              <input
                type="number"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="50"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-2.5 text-sm font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
              {lang === 'en' ? 'Days Since Last Sale (optional)' : 'पिछली बिक्री से दिन (वैकल्पिक)'}
            </label>
            <input
              type="number"
              min="0"
              value={daysSinceLastSale}
              onChange={(e) => setDaysSinceLastSale(e.target.value)}
              className="w-full rounded-2xl border-3 border-ink bg-cream px-3.5 py-2.5 text-sm font-bold tabular-nums text-ink focus:bg-paper focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              {lang === 'en' ? 'Cancel' : 'रद्द करें'}
            </Button>
            <Button type="submit" variant="forest" className="flex-1" disabled={saving}>
              {saving
                ? lang === 'en'
                  ? 'Saving...'
                  : 'सेव हो रहा...'
                : lang === 'en'
                  ? 'Save Product'
                  : 'सामान सेव करें'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

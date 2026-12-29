import { useEffect, useState, type FormEvent } from 'react';
import { PackagePlus, Pencil, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { addProduct, updateProduct } from '../../db/database';
import type { AppLanguage, ProductItem } from '../../types';

interface ProductFormModalProps {
  open: boolean;
  lang: AppLanguage;
  initialProduct?: ProductItem | null;
  initialBarcode?: string;
  onClose: () => void;
}

export const STOCK_UNITS = [
  'piece',
  'packet',
  'kg',
  'g',
  'litre',
  'ml',
  'bag',
  'bottle',
  'strip',
  'box',
  'dozen',
];

export const STOCK_CATEGORIES = [
  'Atta & Grains',
  'Essentials',
  'Oils & Ghee',
  'Snacks & Biscuits',
  'Beverages',
  'Breakfast',
  'Personal & Health',
  'Medicine',
  'Hardware',
  'Stationery',
];

export function ProductFormModal({
  open,
  lang,
  initialProduct = null,
  initialBarcode = '',
  onClose,
}: ProductFormModalProps) {
  const isEdit = Boolean(initialProduct?.id);
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [category, setCategory] = useState(STOCK_CATEGORIES[0]);
  const [unit, setUnit] = useState('piece');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [reorderLevel, setReorderLevel] = useState('5');
  const [barcode, setBarcode] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialProduct) {
      setName(initialProduct.name);
      setHindiName(initialProduct.hindiName === initialProduct.name ? '' : initialProduct.hindiName);
      setCategory(initialProduct.category || STOCK_CATEGORIES[0]);
      setUnit(initialProduct.unit || 'piece');
      setPurchasePrice(
        initialProduct.purchasePrice !== undefined ? String(initialProduct.purchasePrice) : ''
      );
      setSellingPrice(String(initialProduct.price));
      setStock(String(initialProduct.stock));
      setReorderLevel(String(initialProduct.reorderLevel));
      setBarcode(initialProduct.barcode || '');
      setExpiryDate(initialProduct.expiryDate || '');
    } else {
      setName('');
      setHindiName('');
      setCategory(STOCK_CATEGORIES[0]);
      setUnit('packet');
      setPurchasePrice('');
      setSellingPrice('');
      setStock('10');
      setReorderLevel('5');
      setBarcode(initialBarcode || '');
      setExpiryDate('');
    }
  }, [open, initialProduct, initialBarcode]);

  if (!open) return null;

  const buyNum = Number(purchasePrice) || 0;
  const sellNum = Number(sellingPrice) || 0;
  const profit = purchasePrice !== '' && sellingPrice !== '' ? sellNum - buyNum : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        hindiName: hindiName.trim() || name.trim(),
        category,
        unit,
        purchasePrice: purchasePrice !== '' ? Math.max(0, buyNum) : undefined,
        price: Math.max(0, sellNum),
        stock: Math.max(0, Number(stock) || 0),
        reorderLevel: Math.max(0, Number(reorderLevel) || 0),
        barcode: barcode.trim() || undefined,
        expiryDate: expiryDate || undefined,
        daysSinceLastSale: initialProduct?.daysSinceLastSale ?? 0,
      };

      if (isEdit && initialProduct?.id) {
        await updateProduct(initialProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        <div className="flex items-center justify-between border-b-3 border-ink/15 pb-3.5">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-ink ${
                isEdit ? 'bg-mustard' : 'bg-mint'
              }`}
            >
              {isEdit ? (
                <Pencil className="h-5 w-5 text-ink" strokeWidth={2.5} />
              ) : (
                <PackagePlus className="h-5 w-5 text-ink" strokeWidth={2.5} />
              )}
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-forest-dark">
                {isEdit
                  ? lang === 'en'
                    ? 'Edit Product'
                    : 'सामान बदलें'
                  : lang === 'en'
                    ? 'Add New Product'
                    : 'नया सामान जोड़ें'}
              </h2>
              <p className="text-xs font-bold text-ink/65">
                {lang === 'en'
                  ? 'Fill simple details and tap Save.'
                  : 'आसान जानकारी भरें और सेव करें।'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-ink bg-cream hover:bg-mustard"
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          {/* Product Name */}
          <div>
            <label className="mb-1.5 block font-display text-sm font-extrabold text-forest-dark">
              {lang === 'en' ? 'Product Name *' : 'सामान का नाम *'}
            </label>
            <input
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'en' ? 'e.g. Amul Milk 500ml' : 'उदा. अमूल दूध 500ml'}
              className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3.5 text-base font-bold text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
            />
          </div>

          {/* Hindi name + Category */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-display text-sm font-extrabold text-forest-dark">
                {lang === 'en' ? 'Category' : 'कैटेगरी'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3.5 text-base font-bold text-ink focus:bg-paper focus:outline-none"
              >
                {STOCK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-display text-sm font-extrabold text-forest-dark">
                {lang === 'en' ? 'Hindi Name (optional)' : 'हिन्दी नाम (वैकल्पिक)'}
              </label>
              <input
                value={hindiName}
                onChange={(e) => setHindiName(e.target.value)}
                placeholder="उदा. अमूल दूध"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3.5 text-base font-bold text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>
          </div>

          {/* Prices */}
          <div className="rounded-2xl border-3 border-ink bg-cream/70 p-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                  {lang === 'en' ? 'Purchase Price (₹)' : 'ख़रीद दाम (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-2xl border-3 border-ink bg-paper px-4 py-3 text-lg font-extrabold tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                  {lang === 'en' ? 'Selling Price (₹) *' : 'बिक्री दाम (₹) *'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-2xl border-3 border-ink bg-paper px-4 py-3 text-lg font-extrabold tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>
            </div>

            {profit !== null && (
              <p
                className={`mt-2.5 inline-flex rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold tabular-nums ${
                  profit >= 0 ? 'bg-mint text-ink' : 'bg-awning-soft text-ink'
                }`}
              >
                {profit >= 0
                  ? `${lang === 'en' ? 'Profit' : 'फ़ायदा'}: ₹${profit.toFixed(2)} / ${unit}`
                  : `${lang === 'en' ? 'Loss' : 'नुकसान'}: ₹${Math.abs(profit).toFixed(2)} / ${unit}`}
              </p>
            )}
          </div>

          {/* Quantities & Unit */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Quantity *' : 'मात्रा *'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-3 text-lg font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Min Stock *' : 'कम सीमा *'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-3 text-lg font-extrabold tabular-nums text-ink focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide text-forest-dark">
                {lang === 'en' ? 'Unit' : 'इकाई'}
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-3 py-3 text-base font-bold text-ink focus:bg-paper focus:outline-none"
              >
                {STOCK_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Barcode & Expiry Date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-ink/80">
                {lang === 'en' ? 'Barcode (optional)' : 'बारकोड (वैकल्पिक)'}
              </label>
              <input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="8901234567890"
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-bold tabular-nums text-ink placeholder:text-ink/40 focus:bg-paper focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-sm font-bold text-ink/80">
                {lang === 'en' ? 'Expiry Date (optional)' : 'एक्सपायरी तारीख (वैकल्पिक)'}
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-3 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pb-4 pt-3">
            <Button type="button" variant="secondary" size="lg" className="flex-1" onClick={onClose}>
              {lang === 'en' ? 'Cancel' : 'रद्द करें'}
            </Button>
            <Button type="submit" variant="forest" size="lg" className="flex-1" disabled={saving}>
              {saving
                ? lang === 'en'
                  ? 'Saving...'
                  : 'सेव हो रहा...'
                : isEdit
                  ? lang === 'en'
                    ? 'Save Changes'
                    : 'बदलाव सेव करें'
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

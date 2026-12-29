import { Barcode, CheckCircle2, Pencil, ShoppingCart, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { AppLanguage, ProductItem } from '../../types';

interface ScanResultModalProps {
  open: boolean;
  lang: AppLanguage;
  barcode: string;
  product: ProductItem | null;
  onQuickSale: (product: ProductItem) => void;
  onAdjustStock: (product: ProductItem) => void;
  onEditProduct: (product: ProductItem) => void;
  onScanAgain: () => void;
  onClose: () => void;
}

export function ScanResultModal({
  open,
  lang,
  barcode,
  product,
  onQuickSale,
  onAdjustStock,
  onEditProduct,
  onScanAgain,
  onClose,
}: ScanResultModalProps) {
  if (!open || !product) return null;

  const isOut = product.stock === 0;
  const isLow = product.stock > 0 && product.stock <= product.reorderLevel;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-[2rem] border-4 border-ink bg-paper p-5 shadow-retro-lg sm:rounded-[2rem] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {lang === 'en' ? 'Product Found' : 'सामान मिल गया'}
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-forest-dark">
              {lang === 'en' ? product.name : product.hindiName}
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold tabular-nums text-ink/65">
              <Barcode className="h-3.5 w-3.5" /> {barcode}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-3 border-ink bg-cream hover:bg-mustard"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        {/* Stock & Price Summary */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div
            className={`rounded-2xl border-3 border-ink p-3.5 text-center ${
              isOut ? 'bg-red-100' : isLow ? 'bg-mustard' : 'bg-mint'
            }`}
          >
            <p className="text-[11px] font-extrabold uppercase text-ink/75">
              {lang === 'en' ? 'Available' : 'बचा हुआ'}
            </p>
            <p className="font-display text-3xl font-extrabold tabular-nums text-ink">
              {product.stock}
            </p>
            <p className="text-xs font-bold text-ink/80">{product.unit}</p>
          </div>

          <div className="rounded-2xl border-3 border-ink bg-cream p-3.5 text-center">
            <p className="text-[11px] font-extrabold uppercase text-ink/75">
              {lang === 'en' ? 'Selling Price' : 'बिक्री दाम'}
            </p>
            <p className="font-display text-3xl font-extrabold tabular-nums text-forest-dark">
              ₹{product.price}
            </p>
            <p className="text-xs font-bold text-ink/70">/{product.unit}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-5 space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={isOut}
            onClick={() => onQuickSale(product)}
          >
            <ShoppingCart className="h-5 w-5" />
            {lang === 'en'
              ? `Sell 1 ${product.unit} • ₹${product.price}`
              : `1 ${product.unit} बेचें • ₹${product.price}`}
          </Button>

          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="forest" size="md" onClick={() => onAdjustStock(product)}>
              <SlidersHorizontal className="h-4 w-4" />
              {lang === 'en' ? 'Update Stock' : 'स्टॉक बदलें'}
            </Button>
            <Button variant="secondary" size="md" onClick={() => onEditProduct(product)}>
              <Pencil className="h-4 w-4" />
              {lang === 'en' ? 'Edit Item' : 'बदलें'}
            </Button>
          </div>

          <button
            type="button"
            onClick={onScanAgain}
            className="mt-1 w-full rounded-full py-2 text-center font-display text-sm font-extrabold text-forest underline decoration-2 underline-offset-2"
          >
            {lang === 'en' ? 'Scan Another Barcode' : 'दूसरा बारकोड स्कैन करें'}
          </button>
        </div>
      </div>
    </div>
  );
}

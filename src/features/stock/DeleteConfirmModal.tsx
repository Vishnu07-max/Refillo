import { Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { AppLanguage, ProductItem } from '../../types';

interface DeleteConfirmModalProps {
  open: boolean;
  lang: AppLanguage;
  product: ProductItem | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  open,
  lang,
  product,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!open || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-[2rem] border-4 border-ink bg-paper p-6 text-center shadow-retro-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-3 border-ink bg-red-100 text-red-700">
          <Trash2 className="h-7 w-7" strokeWidth={2.5} />
        </div>

        <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
          {lang === 'en' ? 'Delete product?' : 'सामान हटाएँ?'}
        </h2>
        <p className="mt-2 text-sm font-semibold text-ink/75">
          {lang === 'en'
            ? `Remove "${product.name}" from your stock list?`
            : `क्या "${product.hindiName}" को स्टॉक लिस्ट से हटा दें?`}
        </p>

        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            {lang === 'en' ? 'Keep it' : 'रखें'}
          </Button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-full border-3 border-ink bg-red-600 px-5 py-2.5 font-display text-[15px] font-bold text-white shadow-retro transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            {lang === 'en' ? 'Yes, Delete' : 'हाँ, हटाएँ'}
          </button>
        </div>
      </div>
    </div>
  );
}

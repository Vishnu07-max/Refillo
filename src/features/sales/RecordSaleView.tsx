import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ensureSeeded, recordMultiItemSale } from '../../db/database';
import type { PaymentMethod } from '../../lib/supabase/database.types';
import { toUserErrorMessage } from '../../lib/supabase/errors';
import { productService, salesService } from '../../services';
import type { AppLanguage, ProductItem, SaleRecord } from '../../types';

interface RecordSaleViewProps {
  lang: AppLanguage;
  products: ProductItem[];
  onDoneNavigate?: () => void;
  onOpenScanner?: () => void;
}

export function RecordSaleView({
  lang,
  products,
  onDoneNavigate,
  onOpenScanner,
}: RecordSaleViewProps) {
  const { configured, user, activeShop } = useAuth();
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [clientTxId, setClientTxId] = useState<string>(() => `tx-${crypto.randomUUID()}`);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [completedSale, setCompletedSale] = useState<SaleRecord | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const productMap = useMemo(() => {
    const map = new Map<number, ProductItem>();
    products.forEach((p) => {
      if (p.id !== undefined) map.set(p.id, p);
    });
    return map;
  }, [products]);

  const matchingProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.hindiName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q)
    );
  }, [products, query]);

  const cartLines = useMemo(() => {
    return Object.entries(cart)
      .map(([idStr, qty]) => {
        const product = productMap.get(Number(idStr));
        if (!product || qty <= 0) return null;
        return { product, qty, lineTotal: product.price * qty };
      })
      .filter((entry): entry is { product: ProductItem; qty: number; lineTotal: number } =>
        Boolean(entry)
      );
  }, [cart, productMap]);

  const totalItems = cartLines.reduce((sum, l) => sum + l.qty, 0);
  const grandTotal = cartLines.reduce((sum, l) => sum + l.lineTotal, 0);

  const addOne = (item: ProductItem) => {
    if (!item.id) return;
    setError('');
    if (item.stock <= 0) {
      setError(
        lang === 'en'
          ? `${item.name} is out of stock.`
          : `${item.hindiName} स्टॉक में ख़त्म है।`
      );
      return;
    }
    const current = cart[item.id] ?? 0;
    if (current + 1 > item.stock) {
      setError(
        lang === 'en'
          ? `Only ${item.stock} ${item.unit} available for ${item.name}.`
          : `${item.hindiName} सिर्फ़ ${item.stock} ${item.unit} उपलब्ध है।`
      );
      return;
    }
    setCart((prev) => ({ ...prev, [item.id!]: current + 1 }));
  };

  const setQty = (item: ProductItem, nextQty: number) => {
    if (!item.id) return;
    setError('');
    if (nextQty <= 0) {
      setCart((prev) => {
        const copy = { ...prev };
        delete copy[item.id!];
        return copy;
      });
      return;
    }
    if (nextQty > item.stock) {
      setError(
        lang === 'en'
          ? `Only ${item.stock} ${item.unit} available for ${item.name}.`
          : `${item.hindiName} सिर्फ़ ${item.stock} ${item.unit} उपलब्ध है।`
      );
      setCart((prev) => ({ ...prev, [item.id!]: item.stock }));
      return;
    }
    setCart((prev) => ({ ...prev, [item.id!]: nextQty }));
  };

  const removeItem = (productId: number) => {
    setError('');
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const exactBarcode = products.find((p) => (p.barcode || '').toLowerCase() === q);
    if (exactBarcode) {
      addOne(exactBarcode);
      setQuery('');
      return;
    }
    if (matchingProducts.length === 1) {
      addOne(matchingProducts[0]);
      setQuery('');
    }
  };

  const handleConfirmSale = async () => {
    if (cartLines.length === 0 || saving) return;
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      // If authenticated with Supabase & active shop, execute atomic PostgreSQL RPC first
      if (configured && user && activeShop && navigator.onLine) {
        try {
          const remoteProducts = await productService.listProducts(activeShop.id);
          const rpcItems: { product_id: string; quantity: number }[] = [];

          for (const line of cartLines) {
            const match = remoteProducts.find(
              (rp) =>
                (line.product.barcode && rp.barcode === line.product.barcode) ||
                rp.name.toLowerCase() === line.product.name.toLowerCase()
            );
            if (!match) {
              throw new Error(
                `"${line.product.name}" is not yet in your Supabase shop catalog.`
              );
            }
            rpcItems.push({ product_id: match.id, quantity: line.qty });
          }

          await salesService.recordSale({
            shopId: activeShop.id,
            paymentMethod,
            clientTxId,
            items: rpcItems,
          });
          setSavedNotice(
            lang === 'en'
              ? 'Recorded atomically in Supabase & updated locally.'
              : 'Supabase में सुरक्षित दर्ज हो गया और लोकल स्टॉक अपडेट हुआ।'
          );
        } catch (rpcErr) {
          setError(toUserErrorMessage(rpcErr, 'Could not complete Supabase sale.'));
          return;
        }
      }

      const res = await recordMultiItemSale(
        cartLines.map((l) => ({ productId: l.product.id!, qty: l.qty }))
      );
      if (!res.ok || !res.sale) {
        setError(res.error || 'Could not save sale.');
        return;
      }
      setCompletedSale(res.sale);
      setCart({});
      setQuery('');
      setClientTxId(`tx-${crypto.randomUUID()}`);
    } finally {
      setSaving(false);
    }
  };

  const startAnotherSale = () => {
    setCompletedSale(null);
    setError('');
    setSavedNotice('');
    setQuery('');
    setClientTxId(`tx-${crypto.randomUUID()}`);
    setTimeout(() => searchRef.current?.focus(), 60);
  };

  // ---------------- SUCCESS SCREEN ----------------
  if (completedSale) {
    return (
      <div className="mx-auto max-w-lg py-4">
        <Card tone="paper" className="overflow-hidden">
          <div className="border-b-4 border-ink bg-check-forest p-6 text-center text-paper">
            <div className="mx-auto mb-2 w-fit animate-pop-in">
              <KiranaMascot mood="wink" className="h-20 w-20" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3.5 py-1 text-xs font-extrabold uppercase text-ink">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
              {lang === 'en' ? 'Sale Recorded!' : 'बिक्री दर्ज हो गई!'}
            </span>
            <h1 className="mt-3 font-display text-4xl font-extrabold tabular-nums text-mustard">
              ₹{completedSale.total}
            </h1>
            <p className="mt-1 text-xs font-bold text-cream/85">
              {new Date(completedSale.createdAt).toLocaleString(
                lang === 'hi' ? 'hi-IN' : 'en-IN',
                { dateStyle: 'medium', timeStyle: 'short' }
              )}
            </p>
            {savedNotice && (
              <p className="mt-2 inline-block rounded-full border-2 border-mint/60 bg-forest px-3 py-0.5 text-[11px] font-bold text-mint">
                {savedNotice}
              </p>
            )}
          </div>

          <div className="p-5">
            <p className="mb-2 font-display text-xs font-extrabold uppercase tracking-wider text-forest">
              {lang === 'en' ? 'Items Sold (Stock Updated)' : 'बिका हुआ सामान (स्टॉक अपडेटेड)'}
            </p>
            <div className="divide-y-2 divide-dashed divide-ink/20 rounded-2xl border-3 border-ink bg-cream px-4 py-2">
              {(completedSale.items ?? []).map((line) => (
                <div
                  key={line.productId}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <div>
                    <p className="font-display font-extrabold text-forest-dark">
                      {line.productName}
                    </p>
                    <p className="text-xs font-bold text-ink/65">
                      {line.qty} {line.unit} × ₹{line.price}
                    </p>
                  </div>
                  <p className="font-display font-extrabold tabular-nums text-ink">
                    ₹{line.lineTotal}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={startAnotherSale}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-3 border-ink bg-emerald-600 px-6 py-4 font-display text-lg font-extrabold text-white shadow-retro transition-transform hover:-translate-y-0.5 hover:bg-emerald-700 active:translate-y-0.5"
              >
                <RotateCcw className="h-5 w-5" strokeWidth={2.75} />
                {lang === 'en' ? 'Record Another Sale' : 'एक और सेल दर्ज करें'}
              </button>
              {onDoneNavigate && (
                <Button variant="secondary" size="md" className="w-full" onClick={onDoneNavigate}>
                  {lang === 'en' ? 'Back to Dashboard' : 'डैशबोर्ड पर वापस जाएँ'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ---------------- EMPTY SHOP STATE ----------------
  if (products.length === 0) {
    return (
      <Card tone="paper" className="mx-auto max-w-lg p-10 text-center">
        <KiranaMascot mood="happy" className="mx-auto h-24 w-24" />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
          {lang === 'en' ? 'Add products before recording a sale' : 'बिक्री से पहले सामान जोड़ें'}
        </h2>
        <p className="mt-1 text-sm font-semibold text-ink/70">
          {lang === 'en'
            ? 'Load sample Kirana items to try fast billing right away.'
            : 'तुरंत टेस्ट करने के लिए सैंपल सामान लोड करें।'}
        </p>
        <Button variant="primary" className="mt-5" onClick={() => void ensureSeeded()}>
          <Package className="h-4 w-4" />
          {lang === 'en' ? 'Load Sample Items' : 'सैंपल लोड करें'}
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'Record Sale' : 'बिक्री दर्ज करें'}
          </h1>
          <p className="text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? 'Tap products to add. Stock updates automatically offline.'
              : 'सामान चुनें। बिना इंटरनेट के स्टॉक अपने आप कम होगा।'}
          </p>
        </div>
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border-3 border-ink bg-red-100 px-4 py-3 text-sm font-extrabold text-red-800 shadow-retro-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2-Column Fast Billing Layout (Laptop) / Stacked (Mobile) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Search + Matching Products */}
        <div className="space-y-4 lg:col-span-7">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-forest" />
            <input
              ref={searchRef}
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Search product name or scan barcode...'
                  : 'सामान का नाम या बारकोड लिखें...'
              }
              className="w-full rounded-full border-3 border-ink bg-paper py-3.5 pl-12 pr-14 text-base font-bold text-ink shadow-retro-sm placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-forest"
            />
            {onOpenScanner && (
              <button
                type="button"
                onClick={onOpenScanner}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-mustard text-ink hover:bg-mustard-deep"
                aria-label={lang === 'en' ? 'Scan barcode with camera' : 'कैमरे से बारकोड स्कैन करें'}
                title={lang === 'en' ? 'Scan barcode with camera' : 'कैमरे से बारकोड स्कैन करें'}
              >
                <Camera className="h-5 w-5" strokeWidth={2.5} />
              </button>
            )}
          </form>

          {matchingProducts.length === 0 ? (
            <Card tone="paper" className="p-8 text-center">
              <p className="font-display text-lg font-extrabold text-forest-dark">
                {lang === 'en' ? 'No matching product found.' : 'कोई सामान नहीं मिला।'}
              </p>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {matchingProducts.map((item) => {
                const inCart = item.id ? cart[item.id] ?? 0 : 0;
                const out = item.stock <= 0;
                const low = item.stock > 0 && item.stock <= item.reorderLevel;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={out}
                    onClick={() => addOne(item)}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border-3 border-ink p-4 text-left transition-all ${
                      out
                        ? 'cursor-not-allowed bg-cream/60 opacity-60'
                        : inCart > 0
                          ? 'bg-mint shadow-retro'
                          : 'bg-paper shadow-retro-sm hover:-translate-y-0.5 hover:bg-cream hover:shadow-retro active:translate-y-0.5'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-extrabold text-forest-dark">
                        {lang === 'en' ? item.name : item.hindiName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-bold">
                        <span className="tabular-nums text-ink">
                          ₹{item.price}/{item.unit}
                        </span>
                        <span
                          className={`rounded-full border border-ink px-2 py-0.5 text-[10px] font-extrabold ${
                            out
                              ? 'bg-red-600 text-white'
                              : low
                                ? 'bg-mustard text-ink'
                                : 'bg-cream text-forest-dark'
                          }`}
                        >
                          {out
                            ? lang === 'en'
                              ? 'Out'
                              : 'ख़त्म'
                            : `${item.stock} ${lang === 'en' ? 'left' : 'बचा'}`}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {inCart > 0 ? (
                        <span className="flex h-11 min-w-[44px] items-center justify-center rounded-full border-3 border-ink bg-forest px-2 font-display text-lg font-extrabold tabular-nums text-mustard">
                          {inCart}
                        </span>
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border-3 border-ink bg-mustard text-ink">
                          <Plus className="h-5 w-5" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Active Sale Bill / Cart */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <Card tone="paper" className="overflow-hidden">
              <div className="flex items-center justify-between border-b-3 border-ink bg-check-forest px-5 py-4 text-paper">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart className="h-5 w-5 text-mustard" strokeWidth={2.5} />
                  <h2 className="font-display text-xl font-extrabold">
                    {lang === 'en' ? 'Current Bill' : 'अभी का बिल'}
                  </h2>
                </div>
                <span className="rounded-full border-2 border-ink bg-mustard px-3 py-0.5 font-display text-xs font-extrabold tabular-nums text-ink">
                  {totalItems} {lang === 'en' ? 'items' : 'सामान'}
                </span>
              </div>

              {cartLines.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="font-display text-lg font-extrabold text-forest-dark">
                    {lang === 'en' ? 'No items selected yet' : 'अभी कोई सामान नहीं चुना'}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink/65">
                    {lang === 'en'
                      ? 'Tap any product to add it to this sale.'
                      : 'सेल में जोड़ने के लिए किसी सामान पर टैप करें।'}
                  </p>
                </div>
              ) : (
                <div className="divide-y-2 divide-ink/10 px-4 py-1">
                  {cartLines.map(({ product, qty, lineTotal }) => (
                    <div key={product.id} className="space-y-2 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-extrabold text-forest-dark">
                            {lang === 'en' ? product.name : product.hindiName}
                          </p>
                          <p className="text-xs font-bold tabular-nums text-ink/65">
                            ₹{product.price} each • {product.stock} {product.unit} left
                          </p>
                        </div>
                        <button
                          onClick={() => product.id && removeItem(product.id)}
                          className="rounded-full p-1 text-red-700 hover:bg-red-50"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQty(product, qty - 1)}
                            className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-ink bg-cream shadow-retro-sm active:translate-y-0.5"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" strokeWidth={3} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={product.stock}
                            value={qty}
                            onChange={(e) => setQty(product, Number(e.target.value) || 0)}
                            className="h-10 w-16 rounded-xl border-3 border-ink bg-paper text-center font-display text-lg font-extrabold tabular-nums focus:outline-none"
                            aria-label="Quantity"
                          />
                          <button
                            type="button"
                            disabled={qty >= product.stock}
                            onClick={() => setQty(product, qty + 1)}
                            className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-ink bg-mustard shadow-retro-sm active:translate-y-0.5 disabled:opacity-45"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" strokeWidth={3} />
                          </button>
                        </div>

                        <p className="font-display text-xl font-extrabold tabular-nums text-forest-dark">
                          ₹{lineTotal}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Total + Payment Method + Big Green Confirm Sale Button */}
              <div className="border-t-3 border-ink bg-cream p-5">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {(['cash', 'upi', 'card', 'credit'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded-full border-2 border-ink px-3 py-1 font-display text-[11px] font-extrabold uppercase ${
                        paymentMethod === m ? 'bg-forest text-paper' : 'bg-paper text-ink'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-forest-dark">
                    {lang === 'en' ? 'Total Amount' : 'कुल रकम'}
                  </span>
                  <span className="font-display text-4xl font-extrabold tabular-nums text-forest-dark">
                    ₹{grandTotal}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={cartLines.length === 0 || saving}
                  onClick={() => void handleConfirmSale()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border-3 border-ink bg-emerald-600 px-6 py-4 font-display text-lg font-extrabold text-white shadow-retro transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-retro-md active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-6 w-6" strokeWidth={2.75} />
                  {saving
                    ? lang === 'en'
                      ? 'Saving Sale...'
                      : 'सेव हो रहा...'
                    : lang === 'en'
                      ? `Confirm Sale • ₹${grandTotal}`
                      : `बिक्री पक्की करें • ₹${grandTotal}`}
                </button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

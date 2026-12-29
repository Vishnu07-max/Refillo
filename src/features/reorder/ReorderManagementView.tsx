import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Minus,
  PackagePlus,
  Plus,
  Printer,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { restockItem, saveShopProfile } from '../../db/database';
import type { AppLanguage, ProductItem, SaleRecord, ShopProfile } from '../../types';
import { buildReorderRows, formatWhatsAppOrder } from './reorderCalc';

interface ReorderManagementViewProps {
  lang: AppLanguage;
  shopName: string;
  profile?: ShopProfile;
  products: ProductItem[];
  sales: SaleRecord[];
}

export function ReorderManagementView({
  lang,
  shopName,
  profile,
  products,
  sales,
}: ReorderManagementViewProps) {
  const leadTimeDays = profile?.leadTimeDays ?? 3;
  const safetyStock = profile?.safetyStock ?? 5;
  const fallbackMultiplier = profile?.fallbackMultiplier ?? 2;

  const [showSettings, setShowSettings] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'out' | 'low'>('all');
  const [overrides, setOverrides] = useState<Record<number, number>>({});
  const [copied, setCopied] = useState(false);

  const allRows = useMemo(
    () =>
      buildReorderRows(products, sales, {
        leadTimeDays,
        safetyStock,
        fallbackMultiplier,
      }),
    [products, sales, leadTimeDays, safetyStock, fallbackMultiplier]
  );

  const outCount = allRows.filter((r) => r.status === 'out').length;
  const lowCount = allRows.filter((r) => r.status === 'low').length;

  const visibleRows =
    filterTab === 'out'
      ? allRows.filter((r) => r.status === 'out')
      : filterTab === 'low'
        ? allRows.filter((r) => r.status === 'low')
        : allRows;

  const totalOrderUnits = visibleRows.reduce((sum, r) => {
    const qty = (r.product.id !== undefined ? overrides[r.product.id] : undefined) ?? r.suggestedQty;
    return sum + qty;
  }, 0);

  const orderText = useMemo(
    () => formatWhatsAppOrder(shopName, lang, visibleRows, overrides),
    [shopName, lang, visibleRows, overrides]
  );

  const updateQty = (productId: number | undefined, next: number) => {
    if (productId === undefined) return;
    setOverrides((prev) => ({ ...prev, [productId]: Math.max(1, next) }));
  };

  const handleCopy = async () => {
    if (visibleRows.length === 0) return;
    await navigator.clipboard.writeText(orderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    if (visibleRows.length === 0) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(orderText)}`, '_blank', 'noopener');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRestock = async (productId: number | undefined, qty: number) => {
    if (productId === undefined) return;
    await restockItem(productId, qty, 'Supplier reorder');
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Print-only Header */}
      <div className="print-only hidden border-b-2 border-black pb-3">
        <h1 className="text-2xl font-extrabold">REFILLO — Reorder Order List</h1>
        <p className="text-sm">
          Shop: {shopName} • Date:{' '}
          {new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
            dateStyle: 'medium',
          })}
        </p>
      </div>

      {/* Screen Header + Action Bar */}
      <div className="no-print flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'Low Stock & Reorder List' : 'कम सामान और दोबारा मंगवाएं'}
          </h1>
          <p className="text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? 'Smart order quantities built from your real sales & stock levels.'
              : 'आपकी असली बिक्री और स्टॉक के आधार पर ऑर्डर की सही मात्रा।'}
          </p>
        </div>

        <button
          onClick={() => setShowSettings((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-full border-3 border-ink px-4 py-2 font-display text-xs font-extrabold shadow-retro-sm transition-colors ${
            showSettings ? 'bg-mustard text-ink' : 'bg-paper text-ink hover:bg-cream'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={2.5} />
          {lang === 'en' ? 'Reorder Settings' : 'रीऑर्डर नियम'}
        </button>
      </div>

      {/* Configurable Reorder Rule Panel */}
      {showSettings && (
        <Card tone="cream" className="no-print p-5">
          <p className="font-display text-base font-extrabold text-forest-dark">
            {lang === 'en'
              ? 'Configure Smart Reorder Formula'
              : 'रीऑर्डर कैलकुलेशन सेट करें'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-ink/70">
            {lang === 'en'
              ? 'Suggested = (Avg Daily Sales × Lead Time) + Safety Stock − Current Stock'
              : 'सुझाव = (रोज़ की औसत बिक्री × सप्लाई दिन) + सेफ्टी स्टॉक − बचा स्टॉक'}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase text-forest-dark">
                {lang === 'en' ? 'Supplier Lead Time (days)' : 'सप्लाई आने में दिन'}
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={leadTimeDays}
                onChange={(e) =>
                  void saveShopProfile({ leadTimeDays: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded-2xl border-3 border-ink bg-paper px-4 py-2.5 text-base font-extrabold tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase text-forest-dark">
                {lang === 'en' ? 'Safety Stock (units)' : 'सेफ्टी स्टॉक (अतिरिक्त)'}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={safetyStock}
                onChange={(e) =>
                  void saveShopProfile({ safetyStock: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-2xl border-3 border-ink bg-paper px-4 py-2.5 text-base font-extrabold tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-xs font-extrabold uppercase text-forest-dark">
                {lang === 'en' ? 'No-History Rule (× Min)' : 'नए सामान नियम (× न्यूनतम)'}
              </label>
              <select
                value={fallbackMultiplier}
                onChange={(e) =>
                  void saveShopProfile({ fallbackMultiplier: Number(e.target.value) || 2 })
                }
                className="w-full rounded-2xl border-3 border-ink bg-paper px-4 py-2.5 text-base font-extrabold focus:outline-none"
              >
                <option value={1.5}>1.5× min stock</option>
                <option value={2}>2× min stock</option>
                <option value={2.5}>2.5× min stock</option>
                <option value={3}>3× min stock</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {/* Summary Filter Strip */}
      <div className="no-print grid grid-cols-3 gap-3">
        <button
          onClick={() => setFilterTab('all')}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filterTab === 'all' ? 'bg-forest text-paper shadow-retro' : 'bg-paper text-ink'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {allRows.length}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide opacity-90">
            {lang === 'en' ? 'Total To Reorder' : 'कुल रीऑर्डर'}
          </p>
        </button>

        <button
          onClick={() => setFilterTab('out')}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filterTab === 'out' ? 'bg-red-600 text-white shadow-retro' : 'bg-red-50 text-red-900'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {outCount}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide opacity-90">
            {lang === 'en' ? 'Out of Stock' : 'ख़त्म हो चुका'}
          </p>
        </button>

        <button
          onClick={() => setFilterTab('low')}
          className={`rounded-2xl border-3 border-ink p-3.5 text-left transition-all ${
            filterTab === 'low' ? 'bg-mustard text-ink shadow-retro' : 'bg-cream text-ink'
          }`}
        >
          <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
            {lowCount}
          </p>
          <p className="text-[11px] font-extrabold uppercase tracking-wide opacity-90">
            {lang === 'en' ? 'Low Stock' : 'कम सामान'}
          </p>
        </button>
      </div>

      {/* Share / Copy / Print Toolbar */}
      {visibleRows.length > 0 && (
        <div className="no-print flex flex-wrap items-center gap-3">
          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-2 rounded-full border-3 border-ink bg-emerald-600 px-6 py-3 font-display text-base font-extrabold text-white shadow-retro transition-all hover:-translate-y-0.5 hover:bg-emerald-700 active:translate-y-0.5"
          >
            <Share2 className="h-5 w-5" strokeWidth={2.5} />
            {lang === 'en' ? 'Share Order on WhatsApp' : 'WhatsApp पर ऑर्डर भेजें'}
          </button>

          <Button variant="secondary" size="md" onClick={() => void handleCopy()}>
            {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
            {copied
              ? lang === 'en'
                ? 'Copied!'
                : 'कॉपी हो गया!'
              : lang === 'en'
                ? 'Copy List'
                : 'कॉपी करें'}
          </Button>

          <Button variant="secondary" size="md" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            {lang === 'en' ? 'Print Order List' : 'प्रिंट करें'}
          </Button>
        </div>
      )}

      {/* Reorder List Table / Cards */}
      {visibleRows.length === 0 ? (
        <Card tone="paper" className="p-10 text-center">
          <KiranaMascot mood="happy" className="mx-auto h-20 w-20" />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'Sab stock full hai!' : 'सब स्टॉक पूरा है!'}
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? 'No products need reordering right now.'
              : 'अभी किसी भी सामान को दोबारा मँगाने की ज़रूरत नहीं है।'}
          </p>
        </Card>
      ) : (
        <Card tone="paper" className="print-area overflow-hidden">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b-3 border-ink bg-mustard px-5 py-3">
            <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold text-ink">
              <AlertTriangle className="h-4 w-4" strokeWidth={2.5} />
              {visibleRows.length} {lang === 'en' ? 'items' : 'आइटम'} • {totalOrderUnits}{' '}
              {lang === 'en' ? 'total units to order' : 'कुल यूनिट ऑर्डर'}
            </span>
            <span className="text-xs font-extrabold text-ink/75">
              Lead: {leadTimeDays}d • Safety: {safetyStock}
            </span>
          </div>

          <div className="divide-y-2 divide-ink/10">
            {visibleRows.map((row) => {
              const pid = row.product.id;
              const orderQty = (pid !== undefined ? overrides[pid] : undefined) ?? row.suggestedQty;
              const isOut = row.status === 'out';

              return (
                <div
                  key={pid ?? row.product.name}
                  className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                >
                  {/* Product Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          isOut ? 'bg-red-600 text-white' : 'bg-mustard text-ink'
                        }`}
                      >
                        {isOut
                          ? lang === 'en'
                            ? 'Out of stock'
                            : 'ख़त्म'
                          : lang === 'en'
                            ? 'Low stock'
                            : 'कम सामान'}
                      </span>
                      <span className="rounded-lg bg-cream px-2 py-0.5 text-[10px] font-bold text-ink/70">
                        {row.usedSalesHistory
                          ? lang === 'en'
                            ? `Avg ${row.avgDailySales.toFixed(1)}/day sold`
                            : `औसत ${row.avgDailySales.toFixed(1)}/दिन बिक्री`
                          : lang === 'en'
                            ? `Min-stock rule (${fallbackMultiplier}×)`
                            : `न्यूनतम नियम (${fallbackMultiplier}×)`}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-extrabold text-forest-dark">
                      {lang === 'en' ? row.product.name : row.product.hindiName}
                    </h3>
                    <p className="text-xs font-bold tabular-nums text-ink/65">
                      {lang === 'en' ? 'Current' : 'बचा'}:{' '}
                      <strong>
                        {row.product.stock} {row.product.unit}
                      </strong>{' '}
                      • {lang === 'en' ? 'Min' : 'न्यूनतम'}: {row.product.reorderLevel}{' '}
                      {row.product.unit}
                    </p>
                  </div>

                  {/* Editable Order Qty + Restock */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(pid, orderQty - 1)}
                        className="no-print flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream hover:bg-mustard"
                        aria-label="Decrease order qty"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>
                      <div className="text-center">
                        <input
                          type="number"
                          min="1"
                          value={orderQty}
                          onChange={(e) => updateQty(pid, Number(e.target.value) || 1)}
                          className="h-9 w-16 rounded-xl border-2 border-ink bg-paper text-center font-display text-base font-extrabold tabular-nums focus:outline-none"
                          aria-label="Order quantity"
                        />
                        <p className="text-[10px] font-extrabold text-forest">
                          {row.product.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateQty(pid, orderQty + 1)}
                        className="no-print flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-mint hover:bg-mint-soft"
                        aria-label="Increase order qty"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>
                    </div>

                    <Button
                      variant="forest"
                      size="sm"
                      className="no-print"
                      onClick={() => void handleRestock(pid, orderQty)}
                    >
                      <PackagePlus className="h-4 w-4" />
                      {lang === 'en' ? 'Restock' : 'जोड़ें'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Barcode,
  CalendarDays,
  History,
  Package,
  PackagePlus,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { db, deleteProduct, ensureSeeded } from '../../db/database';
import type { AppLanguage, ProductItem, StockMovementType } from '../../types';
import { getExpiryInfo } from '../expiry/expiryUtils';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { ProductFormModal } from './ProductFormModal';
import { StockAdjustModal } from './StockAdjustModal';

type StatusFilter = 'all' | 'available' | 'low' | 'out';
type SortOption = 'updated' | 'name' | 'stock-asc' | 'stock-desc' | 'price-asc' | 'price-desc';
type InnerTab = 'list' | 'history';

interface StockManagementViewProps {
  lang: AppLanguage;
  products: ProductItem[];
  initialStatusFilter?: 'all' | 'low' | 'dead';
  deadStockDays: number;
}

function getStockStatus(item: ProductItem) {
  if (item.stock === 0) return 'out' as const;
  if (item.stock <= item.reorderLevel) return 'low' as const;
  return 'available' as const;
}

const MOVEMENT_META: Record<
  StockMovementType,
  { en: string; hi: string; cls: string; icon: 'in' | 'out' | 'fix' }
> = {
  opening: { en: 'Opening', hi: 'शुरुआती', cls: 'bg-cream text-ink', icon: 'in' },
  in: { en: 'Incoming', hi: 'नया आया', cls: 'bg-mint text-ink', icon: 'in' },
  sale: { en: 'Sale', hi: 'बिक्री', cls: 'bg-mustard text-ink', icon: 'out' },
  damage: { en: 'Damaged', hi: 'ख़राब', cls: 'bg-red-100 text-red-800', icon: 'out' },
  correct: { en: 'Corrected', hi: 'सुधार', cls: 'bg-sky-100 text-sky-900', icon: 'fix' },
};

export function StockManagementView({
  lang,
  products,
  initialStatusFilter = 'all',
  deadStockDays,
}: StockManagementViewProps) {
  const [innerTab, setInnerTab] = useState<InnerTab>('list');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialStatusFilter === 'low' ? 'low' : 'all'
  );
  const [onlyDead, setOnlyDead] = useState(initialStatusFilter === 'dead');
  const [sortBy, setSortBy] = useState<SortOption>('updated');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [adjustProduct, setAdjustProduct] = useState<ProductItem | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ProductItem | null>(null);

  const movements =
    useLiveQuery(() => db.movements.orderBy('createdAt').reverse().limit(100).toArray(), []) ?? [];

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  const counts = useMemo(() => {
    let available = 0;
    let low = 0;
    let out = 0;
    products.forEach((p) => {
      const st = getStockStatus(p);
      if (st === 'available') available += 1;
      else if (st === 'low') low += 1;
      else out += 1;
    });
    return { available, low, out };
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.hindiName.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !(p.barcode || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (onlyDead && p.daysSinceLastSale < deadStockDays) return false;
      const st = getStockStatus(p);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'stock-asc':
          return a.stock - b.stock;
        case 'stock-desc':
          return b.stock - a.stock;
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'updated':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [products, search, categoryFilter, statusFilter, onlyDead, deadStockDays, sortBy]);

  const openAdd = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEdit = (item: ProductItem) => {
    setEditingProduct(item);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingProduct?.id) return;
    await deleteProduct(deletingProduct.id);
    setDeletingProduct(null);
  };

  return (
    <div className="space-y-5">
      {/* Header + Add CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-forest-dark">
            {lang === 'en' ? 'Products' : 'सभी सामान'}
          </h1>
          <p className="text-sm font-semibold text-ink/70">
            {lang === 'en'
              ? 'Add items, update quantities, and check every change.'
              : 'सामान जोड़ें, मात्रा बदलें और हर बदलाव देखें।'}
          </p>
        </div>

        <Button variant="forest" size="md" onClick={openAdd}>
          <PackagePlus className="h-5 w-5" />
          {lang === 'en' ? 'Add Product' : 'सामान जोड़ें'}
        </Button>
      </div>

      {/* Sub-tabs: Products vs Movement History */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setInnerTab('list')}
          className={`inline-flex items-center gap-2 rounded-full border-3 border-ink px-5 py-2 font-display text-sm font-extrabold transition-all ${
            innerTab === 'list' ? 'bg-mustard shadow-retro-sm' : 'bg-paper hover:bg-cream'
          }`}
        >
          <Package className="h-4 w-4" strokeWidth={2.5} />
          {lang === 'en' ? `Products (${products.length})` : `सामान (${products.length})`}
        </button>
        <button
          onClick={() => setInnerTab('history')}
          className={`inline-flex items-center gap-2 rounded-full border-3 border-ink px-5 py-2 font-display text-sm font-extrabold transition-all ${
            innerTab === 'history' ? 'bg-mint shadow-retro-sm' : 'bg-paper hover:bg-cream'
          }`}
        >
          <History className="h-4 w-4" strokeWidth={2.5} />
          {lang === 'en'
            ? `Change Log (${movements.length})`
            : `बदलाव इतिहास (${movements.length})`}
        </button>
      </div>

      {innerTab === 'list' ? (
        <>
          {/* Search + Category + Sort Controls */}
          <Card tone="cream" className="p-4">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Search name, Hindi name or barcode...'
                      : 'नाम, हिन्दी नाम या बारकोड खोजें...'
                  }
                  className="w-full rounded-full border-3 border-ink bg-paper py-2.5 pl-10 pr-4 text-sm font-bold text-ink placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full rounded-full border-3 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-ink focus:outline-none"
                  aria-label="Filter by category"
                >
                  <option value="all">
                    {lang === 'en' ? 'All Categories' : 'सभी कैटेगरी'}
                  </option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full rounded-full border-3 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-ink focus:outline-none"
                  aria-label="Sort products"
                >
                  <option value="updated">
                    {lang === 'en' ? 'Recently Updated' : 'ताज़ा अपडेट'}
                  </option>
                  <option value="name">{lang === 'en' ? 'Name (A–Z)' : 'नाम (A–Z)'}</option>
                  <option value="stock-asc">
                    {lang === 'en' ? 'Stock: Low → High' : 'स्टॉक: कम → ज़्यादा'}
                  </option>
                  <option value="stock-desc">
                    {lang === 'en' ? 'Stock: High → Low' : 'स्टॉक: ज़्यादा → कम'}
                  </option>
                  <option value="price-asc">
                    {lang === 'en' ? 'Price: Low → High' : 'दाम: कम → ज़्यादा'}
                  </option>
                  <option value="price-desc">
                    {lang === 'en' ? 'Price: High → Low' : 'दाम: ज़्यादा → कम'}
                  </option>
                </select>
              </div>
            </div>

            {/* Color-Coded Status Pills */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setOnlyDead(false);
                }}
                className={`rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold ${
                  statusFilter === 'all' && !onlyDead ? 'bg-forest text-paper' : 'bg-paper text-ink'
                }`}
              >
                {lang === 'en' ? `All (${products.length})` : `सभी (${products.length})`}
              </button>
              <button
                onClick={() => {
                  setStatusFilter('available');
                  setOnlyDead(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold ${
                  statusFilter === 'available' ? 'bg-emerald-600 text-white' : 'bg-paper text-ink'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-emerald-400" />
                {lang === 'en'
                  ? `Available (${counts.available})`
                  : `उपलब्ध (${counts.available})`}
              </button>
              <button
                onClick={() => {
                  setStatusFilter('low');
                  setOnlyDead(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold ${
                  statusFilter === 'low' ? 'bg-mustard text-ink' : 'bg-paper text-ink'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-amber-400" />
                {lang === 'en' ? `Running Low (${counts.low})` : `कम सामान (${counts.low})`}
              </button>
              <button
                onClick={() => {
                  setStatusFilter('out');
                  setOnlyDead(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold ${
                  statusFilter === 'out' ? 'bg-red-600 text-white' : 'bg-paper text-ink'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-ink bg-red-500" />
                {lang === 'en' ? `Out of Stock (${counts.out})` : `ख़त्म (${counts.out})`}
              </button>
            </div>
          </Card>

          {/* Product List */}
          {products.length === 0 ? (
            <Card tone="paper" className="p-10 text-center">
              <KiranaMascot mood="wink" className="mx-auto h-24 w-24" />
              <h3 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
                {lang === 'en' ? 'No products yet!' : 'अभी कोई सामान नहीं है!'}
              </h3>
              <p className="mt-1 text-sm font-semibold text-ink/70">
                {lang === 'en'
                  ? 'Add your first product or load sample Kirana items.'
                  : 'अपना पहला सामान जोड़ें या सैंपल आइटम लोड करें।'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button variant="forest" onClick={openAdd}>
                  <PackagePlus className="h-4 w-4" />
                  {lang === 'en' ? 'Add Product' : 'सामान जोड़ें'}
                </Button>
                <Button variant="primary" onClick={() => void ensureSeeded()}>
                  <Package className="h-4 w-4" />
                  {lang === 'en' ? 'Load Sample Items' : 'सैंपल लोड करें'}
                </Button>
              </div>
            </Card>
          ) : visibleProducts.length === 0 ? (
            <Card tone="paper" className="p-8 text-center">
              <p className="font-display text-lg font-extrabold text-forest-dark">
                {lang === 'en'
                  ? 'No products match this filter.'
                  : 'इस फ़िल्टर में कोई सामान नहीं मिला।'}
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visibleProducts.map((item) => {
                const status = getStockStatus(item);
                const statusConfig =
                  status === 'available'
                    ? {
                        label: lang === 'en' ? 'Available' : 'उपलब्ध',
                        pill: 'bg-emerald-600 text-white',
                        border: 'border-ink',
                      }
                    : status === 'low'
                      ? {
                          label: lang === 'en' ? 'Running low' : 'कम सामान',
                          pill: 'bg-mustard text-ink',
                          border: 'border-amber-600',
                        }
                      : {
                          label: lang === 'en' ? 'Out of stock' : 'ख़त्म',
                          pill: 'bg-red-600 text-white',
                          border: 'border-red-700',
                        };

                return (
                  <Card
                    key={item.id}
                    tone="paper"
                    className={`flex flex-col justify-between gap-3 p-4 ${statusConfig.border}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusConfig.pill}`}
                        >
                          {statusConfig.label}
                        </span>
                        <h3 className="mt-2 truncate font-display text-lg font-extrabold text-forest-dark">
                          {lang === 'en' ? item.name : item.hindiName}
                        </h3>
                        <p className="text-xs font-bold text-ink/65">
                          {item.category}
                          {lang === 'en' && item.hindiName !== item.name
                            ? ` • ${item.hindiName}`
                            : ''}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-display text-2xl font-extrabold tabular-nums text-ink">
                          {item.stock}
                        </p>
                        <p className="text-[11px] font-extrabold text-ink/70">{item.unit}</p>
                        <p className="mt-1 rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 font-display text-xs font-extrabold tabular-nums text-forest-dark">
                          ₹{item.price}
                        </p>
                      </div>
                    </div>

                    {(item.barcode || item.expiryDate) && (
                      <div className="flex flex-wrap gap-2 text-[11px] font-bold text-ink/65">
                        {item.barcode && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-cream px-2 py-0.5 tabular-nums">
                            <Barcode className="h-3.5 w-3.5" /> {item.barcode}
                          </span>
                        )}
                        {item.expiryDate && (() => {
                          const exp = getExpiryInfo(item.expiryDate);
                          const expCls =
                            exp.bucket === 'expired'
                              ? 'bg-red-600 text-white border border-ink'
                              : exp.bucket === '7days'
                                ? 'bg-awning text-paper border border-ink'
                                : exp.bucket === '30days'
                                  ? 'bg-mustard text-ink border border-ink'
                                  : 'bg-cream text-ink/70';
                          return (
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 ${expCls}`}
                            >
                              <CalendarDays className="h-3.5 w-3.5" />
                              {exp.bucket === 'expired'
                                ? lang === 'en'
                                  ? `Expired (${item.expiryDate})`
                                  : `एक्सपायर (${item.expiryDate})`
                                : `Exp: ${item.expiryDate}`}
                            </span>
                          );
                        })()}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/10 pt-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="mint"
                          size="sm"
                          onClick={() => setAdjustProduct(item)}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          {lang === 'en' ? 'Adjust Stock' : 'स्टॉक बदलें'}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink hover:bg-mustard"
                          aria-label="Edit product"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={2.5} />
                        </button>
                        <button
                          onClick={() => setDeletingProduct(item)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-red-50 text-red-700 hover:bg-red-100"
                          aria-label="Delete product"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* ---------------- STOCK MOVEMENT HISTORY ---------------- */
        <Card tone="paper" className="overflow-hidden">
          <div className="border-b-3 border-ink bg-mint px-5 py-3.5">
            <h2 className="font-display text-lg font-extrabold text-ink">
              {lang === 'en' ? 'Stock Movement History' : 'स्टॉक बदलाव इतिहास'}
            </h2>
            <p className="text-xs font-bold text-ink/75">
              {lang === 'en'
                ? 'Every incoming delivery, damaged removal, sale, and recount.'
                : 'हर नया स्टॉक, ख़राब सामान, बिक्री और गिनती सुधार।'}
            </p>
          </div>

          {movements.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-display text-lg font-extrabold text-forest-dark">
                {lang === 'en'
                  ? 'No stock movements yet.'
                  : 'अभी कोई स्टॉक बदलाव दर्ज नहीं है।'}
              </p>
            </div>
          ) : (
            <div className="divide-y-2 divide-ink/10">
              {movements.map((mv) => {
                const meta = MOVEMENT_META[mv.type];
                const positive = mv.delta > 0;
                return (
                  <div
                    key={mv.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink ${meta.cls}`}
                      >
                        {meta.icon === 'in' ? (
                          <ArrowDownLeft className="h-4 w-4" strokeWidth={2.5} />
                        ) : meta.icon === 'out' ? (
                          <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
                        ) : (
                          <SlidersHorizontal className="h-4 w-4" strokeWidth={2.5} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-extrabold text-forest-dark">
                          {mv.productName}
                        </p>
                        <p className="text-xs font-bold text-ink/60">
                          {lang === 'en' ? meta.en : meta.hi}
                          {mv.note ? ` • ${mv.note}` : ''} •{' '}
                          {new Date(mv.createdAt).toLocaleString(
                            lang === 'hi' ? 'hi-IN' : 'en-IN',
                            { dateStyle: 'short', timeStyle: 'short' }
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-flex rounded-full border-2 border-ink px-2.5 py-0.5 font-display text-xs font-extrabold tabular-nums ${
                          positive
                            ? 'bg-mint text-ink'
                            : mv.delta < 0
                              ? 'bg-red-100 text-red-800'
                              : 'bg-cream text-ink'
                        }`}
                      >
                        {positive ? `+${mv.delta}` : mv.delta}
                      </span>
                      <p className="mt-0.5 text-[11px] font-bold tabular-nums text-ink/60">
                        {mv.previousStock} → {mv.newStock}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Modals */}
      <ProductFormModal
        open={formOpen}
        lang={lang}
        initialProduct={editingProduct}
        onClose={() => setFormOpen(false)}
      />
      <StockAdjustModal
        open={Boolean(adjustProduct)}
        lang={lang}
        product={adjustProduct}
        onClose={() => setAdjustProduct(null)}
      />
      <DeleteConfirmModal
        open={Boolean(deletingProduct)}
        lang={lang}
        product={deletingProduct}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

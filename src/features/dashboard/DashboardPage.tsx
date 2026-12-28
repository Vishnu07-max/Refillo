import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Check,
  ClipboardList,
  Copy,
  Home,
  Languages,
  Minus,
  Package,
  PackagePlus,
  Plus,
  ReceiptText,
  Search,
  Settings,
  Share2,
  ShoppingCart,
  Trash2,
  TrendingDown,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { RefilloLogo } from '../../components/brand/RefilloLogo';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  clearShopData,
  db,
  deleteProduct,
  ensureSeeded,
  isToday,
  recordQuickSale,
  restockItem,
  saveShopProfile,
} from '../../db/database';
import type { AppLanguage, DashboardTab } from '../../types';
import { getCopy } from './i18n';
import { AddProductModal } from './modals/AddProductModal';
import { RecordSaleModal } from './modals/RecordSaleModal';

const DEAD_DAY_OPTIONS = [15, 30, 45, 60];

export function DashboardPage() {
  const { navigate } = useRouter();
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [addOpen, setAddOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'dead'>('all');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  // Live IndexedDB queries (real data, zero hardcoded stats)
  const profile = useLiveQuery(() => db.profile.toCollection().first(), []);
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];
  const sales = useLiveQuery(() => db.sales.orderBy('createdAt').reverse().toArray(), []) ?? [];

  const lang: AppLanguage = profile?.language ?? 'en';
  const shopName = profile?.name || 'My Dukaan';
  const deadStockDays = profile?.deadStockDays ?? 30;
  const t = getCopy(lang);

  // Settings form state synced lazily when opening settings
  const [draftName, setDraftName] = useState(shopName);
  const [draftOwner, setDraftOwner] = useState(profile?.ownerName ?? '');
  const [draftDeadDays, setDraftDeadDays] = useState(deadStockDays);

  useEffect(() => {
    setDraftName(profile?.name || 'My Dukaan');
    setDraftOwner(profile?.ownerName || '');
    setDraftDeadDays(profile?.deadStockDays ?? 30);
  }, [profile?.name, profile?.ownerName, profile?.deadStockDays]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Derived real metrics
  const todaySales = useMemo(() => sales.filter((s) => isToday(s.createdAt)), [sales]);
  const todayRevenue = useMemo(
    () => todaySales.reduce((acc, s) => acc + s.total, 0),
    [todaySales]
  );
  const lowStockItems = useMemo(
    () =>
      products
        .filter((p) => p.stock <= p.reorderLevel)
        .sort((a, b) => a.stock - b.stock),
    [products]
  );
  const noMovementItems = useMemo(
    () =>
      products
        .filter((p) => p.daysSinceLastSale >= deadStockDays)
        .sort((a, b) => b.daysSinceLastSale - a.daysSinceLastSale),
    [products, deadStockDays]
  );

  const filteredStock = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.hindiName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (stockFilter === 'low') return p.stock <= p.reorderLevel;
      if (stockFilter === 'dead') return p.daysSinceLastSale >= deadStockDays;
      return true;
    });
  }, [products, search, stockFilter, deadStockDays]);

  const toggleLanguage = async () => {
    await saveShopProfile({ language: lang === 'en' ? 'hi' : 'en' });
  };

  const changeDeadDays = async (days: number) => {
    await saveShopProfile({ deadStockDays: days });
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    await saveShopProfile({
      name: draftName.trim() || 'My Dukaan',
      ownerName: draftOwner.trim(),
      deadStockDays: draftDeadDays,
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2200);
  };

  const reorderText = useMemo(() => {
    const header =
      lang === 'en'
        ? `REFILLO Reorder List — ${shopName}\n`
        : `REFILLO रीऑर्डर लिस्ट — ${shopName}\n`;
    const lines = lowStockItems.map((item) => {
      const suggested = Math.max(item.reorderLevel * 2 - item.stock, 5);
      return `• ${lang === 'en' ? item.name : item.hindiName}: ${suggested} ${item.unit} (left: ${item.stock})`;
    });
    return `${header}${lines.join('\n')}`;
  }, [lowStockItems, shopName, lang]);

  const handleCopyOrder = async () => {
    if (!lowStockItems.length) return;
    await navigator.clipboard.writeText(reorderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!lowStockItems.length) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(reorderText)}`, '_blank', 'noopener');
  };

  const handleClearData = async () => {
    if (window.confirm(t.clearConfirm)) {
      await clearShopData();
    }
  };

  const navItems: { id: DashboardTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'overview', label: t.navDashboard, icon: Home },
    { id: 'stock', label: t.navStock, icon: Boxes, badge: products.length || undefined },
    { id: 'reorder', label: t.navReorder, icon: ClipboardList, badge: lowStockItems.length || undefined },
    { id: 'sales', label: t.navSales, icon: ReceiptText },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  const openLowStockView = () => {
    setStockFilter('low');
    setTab('stock');
  };

  return (
    <div className="min-h-screen bg-check-cream text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r-4 border-ink bg-check-forest p-4 text-paper lg:flex">
        <button onClick={() => navigate('/')} className="mb-6 text-left">
          <RefilloLogo inverted showTagline />
        </button>

        <nav className="flex-1 space-y-2" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl border-3 px-4 py-3 font-display text-[15px] font-bold transition-all ${
                  active
                    ? 'border-ink bg-mustard text-ink shadow-retro-sm'
                    : 'border-transparent text-cream hover:border-mint/40 hover:bg-forest-light'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" strokeWidth={2.5} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full border-2 border-ink px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                      active ? 'bg-paper text-ink' : 'bg-mint text-ink'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 space-y-2.5 border-t-2 border-cream/20 pt-4">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={() => setSaleOpen(true)}
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={2.5} /> {t.actionRecordSale}
          </Button>
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-cream/30 py-2 text-xs font-bold text-cream hover:bg-forest-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t.backHome}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col pb-24 lg:pl-64 lg:pb-10">
        {/* Top Dashboard Header */}
        <header className="sticky top-0 z-30 border-b-4 border-ink bg-cream/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => navigate('/')} className="shrink-0 lg:hidden">
                <RefilloLogo />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-extrabold leading-tight text-forest-dark sm:text-xl">
                  {shopName}
                </p>
                <p className="hidden text-[11px] font-bold text-forest sm:block">
                  {new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* Online / Offline Indicator */}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-1 text-[11px] font-extrabold shadow-retro-sm sm:px-3 sm:text-xs ${
                  isOnline ? 'bg-mint text-ink' : 'bg-mustard text-ink'
                }`}
              >
                {isOnline ? (
                  <Wifi className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
                <span className="hidden sm:inline">{isOnline ? t.online : t.offline}</span>
              </span>

              {/* Hindi / English Toggle */}
              <button
                onClick={() => void toggleLanguage()}
                className="inline-flex items-center gap-1.5 rounded-full border-3 border-ink bg-paper px-3 py-1 font-display text-xs font-extrabold text-ink shadow-retro-sm hover:bg-mustard sm:text-sm"
                aria-label="Switch language"
              >
                <Languages className="h-4 w-4 text-forest" />
                {lang === 'en' ? 'हिन्दी' : 'ENG'}
              </button>

              {/* Profile / Settings button */}
              <button
                onClick={() => setTab('settings')}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-3 border-ink shadow-retro-sm transition-colors sm:h-10 sm:w-10 ${
                  tab === 'settings' ? 'bg-mustard text-ink' : 'bg-paper text-ink hover:bg-cream-dark'
                }`}
                aria-label={t.navSettings}
              >
                <Settings className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Views */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {/* ---------------- OVERVIEW TAB ---------------- */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <Card tone="forest" className="p-5 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Badge tone="mint" className="mb-2.5">
                      {shopName}
                    </Badge>
                    <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-paper sm:text-4xl">
                      {t.welcomeHeading}
                    </h1>
                    <p className="mt-1.5 text-sm font-semibold text-cream/90">
                      {t.welcomeSub}
                    </p>
                  </div>
                  <div className="hidden shrink-0 animate-float-slow sm:block">
                    <KiranaMascot mood="happy" className="h-24 w-24" />
                  </div>
                </div>
              </Card>

              {/* 4 Functional KPI Statistics Cards */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
                <Card
                  tone="paper"
                  interactive
                  onClick={() => {
                    setStockFilter('all');
                    setTab('stock');
                  }}
                  className="p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-cream">
                      <Boxes className="h-5 w-5 text-forest-dark" strokeWidth={2.5} />
                    </span>
                    <span className="text-[11px] font-extrabold uppercase text-forest">
                      {t.viewAll}
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-forest-dark sm:text-4xl">
                    {products.length}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-ink/75">
                    {t.statTotalProducts}
                  </p>
                </Card>

                <Card
                  tone="mint"
                  interactive
                  onClick={() => setTab('sales')}
                  className="p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-paper">
                      <ShoppingCart className="h-5 w-5 text-ink" strokeWidth={2.5} />
                    </span>
                    <span className="rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                      ₹{todayRevenue}
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-ink sm:text-4xl">
                    {todaySales.length}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-ink/80">{t.statSalesToday}</p>
                </Card>

                <Card
                  tone="mustard"
                  interactive
                  onClick={openLowStockView}
                  className="border-4 border-awning p-4 shadow-[0_0_0_2px_#172C22,5px_5px_0px_#172C22] sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-paper">
                      <AlertTriangle className="h-5 w-5 text-awning" strokeWidth={2.5} />
                    </span>
                    {lowStockItems.length > 0 && (
                      <Badge tone="awning">{t.lowBadge}</Badge>
                    )}
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-ink sm:text-4xl">
                    {lowStockItems.length}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-ink/85">{t.statLowStock}</p>
                </Card>

                <Card
                  tone="cream"
                  interactive
                  onClick={() => {
                    setStockFilter('dead');
                    setTab('stock');
                  }}
                  className="p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-awning-soft">
                      <TrendingDown className="h-5 w-5 text-ink" strokeWidth={2.5} />
                    </span>
                    <span className="text-[11px] font-extrabold text-ink/70">
                      {deadStockDays}+d
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-forest-dark sm:text-4xl">
                    {noMovementItems.length}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-ink/75">{t.statNoMovement}</p>
                </Card>
              </div>

              {/* 4 Quick Actions */}
              <section>
                <h2 className="mb-3 font-display text-xl font-extrabold text-forest-dark">
                  {t.quickActions}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Button
                    variant="forest"
                    size="md"
                    className="h-14 w-full justify-start rounded-2xl px-4"
                    onClick={() => setAddOpen(true)}
                  >
                    <PackagePlus className="h-5 w-5 shrink-0" />
                    <span className="truncate">{t.actionAddProduct}</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    className="h-14 w-full justify-start rounded-2xl px-4"
                    onClick={() => setSaleOpen(true)}
                  >
                    <ShoppingCart className="h-5 w-5 shrink-0" />
                    <span className="truncate">{t.actionRecordSale}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    className="h-14 w-full justify-start rounded-2xl px-4"
                    onClick={openLowStockView}
                  >
                    <AlertTriangle className="h-5 w-5 shrink-0 text-awning" />
                    <span className="truncate">{t.actionViewLow}</span>
                  </Button>
                  <Button
                    variant="mint"
                    size="md"
                    className="h-14 w-full justify-start rounded-2xl px-4"
                    onClick={() => setTab('reorder')}
                  >
                    <ClipboardList className="h-5 w-5 shrink-0" />
                    <span className="truncate">{t.actionReorderList}</span>
                  </Button>
                </div>
              </section>

              {/* Empty state for brand-new shops */}
              {products.length === 0 ? (
                <Card tone="paper" className="p-8 text-center">
                  <div className="mx-auto w-fit">
                    <KiranaMascot mood="wink" className="h-24 w-24" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
                    {t.emptyShopTitle}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm font-semibold text-ink/75">
                    {t.emptyShopSub}
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button variant="forest" onClick={() => setAddOpen(true)}>
                      <PackagePlus className="h-4 w-4" /> {t.actionAddProduct}
                    </Button>
                    <Button variant="primary" onClick={() => void ensureSeeded()}>
                      <Package className="h-4 w-4" /> {t.loadSamples}
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Low Stock Section */}
                  <Card tone="paper" className="flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between border-b-3 border-ink bg-mustard px-5 py-3.5">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          {t.lowStockTitle} ({lowStockItems.length})
                        </h3>
                        <p className="text-[11px] font-bold text-ink/75">{t.lowStockSub}</p>
                      </div>
                      <button
                        onClick={() => setTab('reorder')}
                        className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold hover:bg-cream"
                      >
                        {t.navReorder} →
                      </button>
                    </div>

                    {lowStockItems.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="font-display text-lg font-extrabold text-forest-dark">
                          {t.emptyLowTitle}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink/70">{t.emptyLowSub}</p>
                      </div>
                    ) : (
                      <div className="divide-y-2 divide-ink/10">
                        {lowStockItems.slice(0, 5).map((item) => {
                          const isOut = item.stock === 0;
                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 px-5 py-3.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-display text-sm font-extrabold text-forest-dark">
                                  {lang === 'en' ? item.name : item.hindiName}
                                </p>
                                <div className="mt-1 flex items-center gap-2">
                                  <span
                                    className={`inline-flex items-center rounded-full border-2 border-ink px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                      isOut ? 'bg-awning text-paper' : 'bg-mustard text-ink'
                                    }`}
                                  >
                                    {isOut ? t.outOfStock : t.lowBadge}
                                  </span>
                                  <span className="text-xs font-bold tabular-nums text-ink/70">
                                    {item.stock} {item.unit} left
                                  </span>
                                </div>
                              </div>
                              <Button
                                variant="forest"
                                size="sm"
                                onClick={() => item.id && void restockItem(item.id, 5)}
                              >
                                {t.restockPlus5}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </Card>

                  {/* No Movement Section (Configurable Days) */}
                  <Card tone="paper" className="flex flex-col overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-ink bg-cream px-5 py-3.5">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-forest-dark">
                          {t.noMovementTitle} ({noMovementItems.length})
                        </h3>
                        <p className="text-[11px] font-bold text-ink/70">
                          {t.noMovementSub} {deadStockDays} {t.daysLabel}
                        </p>
                      </div>
                      <select
                        value={deadStockDays}
                        onChange={(e) => void changeDeadDays(Number(e.target.value))}
                        className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold text-ink focus:outline-none"
                        aria-label={t.deadStockLabel}
                      >
                        {DEAD_DAY_OPTIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}+ {t.daysLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    {noMovementItems.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="font-display text-lg font-extrabold text-forest-dark">
                          {t.emptyNoMoveTitle}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink/70">
                          {t.emptyNoMoveSub}
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y-2 divide-ink/10">
                        {noMovementItems.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-5 py-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-extrabold text-forest-dark">
                                {lang === 'en' ? item.name : item.hindiName}
                              </p>
                              <p className="text-xs font-bold text-ink/65">
                                {item.stock} {item.unit} • ₹{item.price}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full border-2 border-ink bg-awning-soft px-3 py-1 text-xs font-extrabold tabular-nums text-ink">
                              {item.daysSinceLastSale}d slow
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  {/* Recent Sales Section */}
                  <Card tone="paper" className="overflow-hidden lg:col-span-2">
                    <div className="flex items-center justify-between border-b-3 border-ink bg-mint px-5 py-3.5">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          {t.recentSalesTitle}
                        </h3>
                        <p className="text-[11px] font-bold text-ink/75">{t.recentSalesSub}</p>
                      </div>
                      <button
                        onClick={() => setTab('sales')}
                        className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold hover:bg-cream"
                      >
                        {t.viewAll} →
                      </button>
                    </div>

                    {sales.length === 0 ? (
                      <div className="flex flex-col items-center p-8 text-center">
                        <p className="font-display text-lg font-extrabold text-forest-dark">
                          {t.emptySalesTitle}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink/70">
                          {t.emptySalesSub}
                        </p>
                        <Button
                          variant="primary"
                          size="sm"
                          className="mt-4"
                          onClick={() => setSaleOpen(true)}
                        >
                          <ShoppingCart className="h-4 w-4" /> {t.actionRecordSale}
                        </Button>
                      </div>
                    ) : (
                      <div className="divide-y-2 divide-ink/10">
                        {sales.slice(0, 6).map((sale) => (
                          <div
                            key={sale.id}
                            className="flex items-center justify-between gap-3 px-5 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-extrabold text-forest-dark">
                                {sale.productName}
                              </p>
                              <p className="text-xs font-bold text-ink/60">
                                Qty: {sale.qty} •{' '}
                                {new Date(sale.createdAt).toLocaleTimeString(
                                  lang === 'hi' ? 'hi-IN' : 'en-IN',
                                  { hour: '2-digit', minute: '2-digit' }
                                )}
                              </p>
                            </div>
                            <span className="rounded-full border-2 border-ink bg-mint-soft px-3 py-1 font-display text-sm font-extrabold tabular-nums text-ink">
                              ₹{sale.total}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              )}
            </div>
          )}

          {/* ---------------- STOCK TAB ---------------- */}
          {tab === 'stock' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-3xl font-extrabold text-forest-dark">
                  {t.navStock} ({products.length})
                </h1>
                <Button variant="forest" onClick={() => setAddOpen(true)}>
                  <PackagePlus className="h-4 w-4" /> {t.actionAddProduct}
                </Button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-full border-3 border-ink bg-paper py-2.5 pl-10 pr-4 text-sm font-bold text-ink shadow-retro-sm focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'low', 'dead'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setStockFilter(f)}
                      className={`rounded-full border-3 border-ink px-4 py-1.5 font-display text-xs font-extrabold ${
                        stockFilter === f
                          ? f === 'low'
                            ? 'bg-mustard shadow-retro-sm'
                            : 'bg-forest text-paper shadow-retro-sm'
                          : 'bg-paper text-ink'
                      }`}
                    >
                      {f === 'all' ? 'All' : f === 'low' ? t.statLowStock : t.statNoMovement}
                    </button>
                  ))}
                </div>
              </div>

              {filteredStock.length === 0 ? (
                <Card tone="paper" className="p-8 text-center">
                  <p className="font-display text-lg font-extrabold text-forest-dark">
                    No matching products found.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-4"
                    onClick={() => setAddOpen(true)}
                  >
                    <PackagePlus className="h-4 w-4" /> {t.actionAddProduct}
                  </Button>
                </Card>
              ) : (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {filteredStock.map((item) => {
                    const isLow = item.stock <= item.reorderLevel;
                    return (
                      <Card
                        key={item.id}
                        tone={isLow ? 'mustard' : 'paper'}
                        className="flex flex-col justify-between gap-3 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate font-display text-lg font-extrabold text-forest-dark">
                              {lang === 'en' ? item.name : item.hindiName}
                            </h3>
                            <p className="text-xs font-bold text-ink/70">
                              {item.category} • ₹{item.price}/{item.unit} • Min {item.reorderLevel}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-display text-2xl font-extrabold tabular-nums">
                              {item.stock}
                            </p>
                            <p className="text-[11px] font-bold text-ink/70">{item.unit}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t-2 border-ink/15 pt-3">
                          <button
                            onClick={() => item.id && void deleteProduct(item.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-paper text-awning hover:bg-awning-soft"
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={item.stock === 0}
                              onClick={() => item.id && void recordQuickSale(item.id, 1)}
                            >
                              <Minus className="h-3.5 w-3.5" /> 1 Sale
                            </Button>
                            <Button
                              variant="forest"
                              size="sm"
                              onClick={() => item.id && void restockItem(item.id, 5)}
                            >
                              <Plus className="h-3.5 w-3.5" /> 5
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ---------------- REORDER TAB ---------------- */}
          {tab === 'reorder' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-3xl font-extrabold text-forest-dark">
                    {t.reorderTitle} ({lowStockItems.length})
                  </h1>
                  <p className="text-sm font-semibold text-ink/75">{t.reorderSub}</p>
                </div>
                {lowStockItems.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={() => void handleCopyOrder()}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? t.copiedOrder : t.copyOrder}
                    </Button>
                    <Button variant="mint" size="sm" onClick={handleShareWhatsApp}>
                      <Share2 className="h-4 w-4" /> {t.whatsappShare}
                    </Button>
                  </div>
                )}
              </div>

              {lowStockItems.length === 0 ? (
                <Card tone="paper" className="p-8 text-center">
                  <KiranaMascot mood="happy" className="mx-auto h-20 w-20" />
                  <h3 className="mt-3 font-display text-xl font-extrabold text-forest-dark">
                    {t.emptyLowTitle}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-ink/70">{t.emptyLowSub}</p>
                </Card>
              ) : (
                <Card tone="paper" className="overflow-hidden">
                  <div className="divide-y-2 divide-ink/10">
                    {lowStockItems.map((item) => {
                      const suggested = Math.max(item.reorderLevel * 2 - item.stock, 5);
                      return (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                        >
                          <div>
                            <p className="font-display text-base font-extrabold text-forest-dark">
                              {lang === 'en' ? item.name : item.hindiName}
                            </p>
                            <p className="text-xs font-bold text-ink/70">
                              Available: {item.stock} {item.unit} • Alert: {item.reorderLevel}{' '}
                              {item.unit}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge tone="mustard">
                              Order {suggested} {item.unit}
                            </Badge>
                            <Button
                              variant="forest"
                              size="sm"
                              onClick={() => item.id && void restockItem(item.id, suggested)}
                            >
                              {t.markRestocked}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* ---------------- SALES HISTORY TAB ---------------- */}
          {tab === 'sales' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-3xl font-extrabold text-forest-dark">
                  {t.recentSalesTitle} ({sales.length})
                </h1>
                <Button variant="primary" onClick={() => setSaleOpen(true)}>
                  <ShoppingCart className="h-4 w-4" /> {t.actionRecordSale}
                </Button>
              </div>

              {sales.length === 0 ? (
                <Card tone="paper" className="p-8 text-center">
                  <p className="font-display text-lg font-extrabold text-forest-dark">
                    {t.emptySalesTitle}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink/70">{t.emptySalesSub}</p>
                </Card>
              ) : (
                <Card tone="paper" className="overflow-hidden">
                  <div className="divide-y-2 divide-ink/10">
                    {sales.map((sale) => (
                      <div
                        key={sale.id}
                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                      >
                        <div>
                          <p className="font-display text-sm font-extrabold text-forest-dark">
                            {sale.productName}
                          </p>
                          <p className="text-xs font-bold text-ink/60">
                            Qty: {sale.qty} •{' '}
                            {new Date(sale.createdAt).toLocaleString(
                              lang === 'hi' ? 'hi-IN' : 'en-IN',
                              { dateStyle: 'medium', timeStyle: 'short' }
                            )}
                          </p>
                        </div>
                        <span className="rounded-full border-2 border-ink bg-mint px-3 py-1 font-display text-sm font-extrabold tabular-nums">
                          ₹{sale.total}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* ---------------- SETTINGS TAB ---------------- */}
          {tab === 'settings' && (
            <div className="max-w-xl space-y-6">
              <h1 className="font-display text-3xl font-extrabold text-forest-dark">
                {t.settingsTitle}
              </h1>

              <Card tone="paper" className="p-6">
                <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-4">
                  <div>
                    <label className="mb-1 block font-display text-sm font-bold text-forest-dark">
                      {t.shopNameLabel}
                    </label>
                    <input
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-2.5 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-sm font-bold text-forest-dark">
                      {t.ownerLabel}
                    </label>
                    <input
                      value={draftOwner}
                      onChange={(e) => setDraftOwner(e.target.value)}
                      className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-2.5 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-sm font-bold text-forest-dark">
                      {t.deadStockLabel}
                    </label>
                    <select
                      value={draftDeadDays}
                      onChange={(e) => setDraftDeadDays(Number(e.target.value))}
                      className="w-full rounded-2xl border-3 border-ink bg-cream px-4 py-2.5 text-sm font-bold text-ink focus:bg-paper focus:outline-none"
                    >
                      {DEAD_DAY_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d} {t.daysLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <Button type="submit" variant="forest">
                      {t.saveSettings}
                    </Button>
                    {savedMsg && <Badge tone="mint">{t.savedToast}</Badge>}
                  </div>
                </form>
              </Card>

              <Card tone="cream" className="p-6">
                <h3 className="font-display text-lg font-extrabold text-forest-dark">
                  {t.dangerZone}
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button variant="primary" size="sm" onClick={() => void ensureSeeded()}>
                    <Package className="h-4 w-4" /> {t.loadSamples}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleClearData()}
                  >
                    <Trash2 className="h-4 w-4 text-awning" /> {t.clearAll}
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-ink bg-paper px-2 pb-2 pt-1.5 lg:hidden"
        aria-label="Mobile dashboard navigation"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end gap-1">
          <button
            onClick={() => setTab('overview')}
            className={`flex flex-col items-center rounded-xl py-1.5 text-[10px] font-extrabold ${
              tab === 'overview' ? 'bg-mustard text-ink border-2 border-ink' : 'text-ink/75'
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-0.5">{t.navDashboard}</span>
          </button>

          <button
            onClick={() => setTab('stock')}
            className={`flex flex-col items-center rounded-xl py-1.5 text-[10px] font-extrabold ${
              tab === 'stock' ? 'bg-mustard text-ink border-2 border-ink' : 'text-ink/75'
            }`}
          >
            <Boxes className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-0.5">{t.navStock}</span>
          </button>

          <button
            onClick={() => setSaleOpen(true)}
            className="mx-auto -mt-5 flex h-14 w-14 flex-col items-center justify-center rounded-full border-3 border-ink bg-forest text-mustard shadow-retro active:translate-y-0.5"
            aria-label={t.actionRecordSale}
          >
            <Plus className="h-6 w-6" strokeWidth={3} />
            <span className="text-[9px] font-extrabold uppercase leading-none text-paper">
              {t.navSale}
            </span>
          </button>

          <button
            onClick={() => setTab('reorder')}
            className={`relative flex flex-col items-center rounded-xl py-1.5 text-[10px] font-extrabold ${
              tab === 'reorder' ? 'bg-mustard text-ink border-2 border-ink' : 'text-ink/75'
            }`}
          >
            <ClipboardList className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-0.5">{t.navReorder}</span>
            {lowStockItems.length > 0 && (
              <span className="absolute right-2 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-ink bg-awning px-1 text-[9px] font-extrabold text-paper">
                {lowStockItems.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setTab('settings')}
            className={`flex flex-col items-center rounded-xl py-1.5 text-[10px] font-extrabold ${
              tab === 'settings' ? 'bg-mustard text-ink border-2 border-ink' : 'text-ink/75'
            }`}
          >
            <Settings className="h-5 w-5" strokeWidth={2.5} />
            <span className="mt-0.5">{t.navSettings}</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <AddProductModal open={addOpen} lang={lang} onClose={() => setAddOpen(false)} />
      <RecordSaleModal
        open={saleOpen}
        lang={lang}
        products={products}
        onClose={() => setSaleOpen(false)}
      />
    </div>
  );
}

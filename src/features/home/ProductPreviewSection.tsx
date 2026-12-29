import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Package,
  ShoppingBag,
  TrendingDown,
  WifiOff,
} from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

type PreviewTab = 'low' | 'all' | 'dead';

const PREVIEW_ROWS = [
  { name: 'Aashirvaad Atta 5kg', hi: 'आशीर्वाद आटा', stock: 2, min: 6, price: 265, status: 'low' as const },
  { name: 'Tata Salt 1kg', hi: 'टाटा नमक', stock: 3, min: 10, price: 28, status: 'low' as const },
  { name: 'Red Label Tea 250g', hi: 'रेड लेबल चाय', stock: 2, min: 5, price: 135, status: 'low' as const },
  { name: 'Fortune Mustard Oil 1L', hi: 'सरसों तेल', stock: 18, min: 8, price: 162, status: 'ok' as const },
  { name: 'Saffola Oats 500g', hi: 'सफोला ओट्स', stock: 9, min: 4, price: 118, status: 'dead' as const },
  { name: 'Chyawanprash 500g', hi: 'च्यवनप्राश', stock: 6, min: 3, price: 215, status: 'dead' as const },
];

export function ProductPreviewSection() {
  const { navigate } = useRouter();
  const [tab, setTab] = useState<PreviewTab>('low');

  const filtered =
    tab === 'all'
      ? PREVIEW_ROWS
      : tab === 'low'
        ? PREVIEW_ROWS.filter((r) => r.status === 'low')
        : PREVIEW_ROWS.filter((r) => r.status === 'dead');

  return (
    <section className="border-b-4 border-ink bg-check-cream-soft">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="mustard" className="mb-4">
            <Package className="h-3.5 w-3.5" /> Interactive Product Preview
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-dark sm:text-5xl">
            Works on Laptop.
            <br />
            Lives in your Pocket.
          </h2>
          <p className="mt-4 text-base font-semibold text-ink/80 sm:text-lg">
            Whether you sit at the billing counter or walk the aisles with your phone, REFILLO keeps
            your whole dukaan crystal clear.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => setTab('low')}
            className={`rounded-full border-3 border-ink px-5 py-2 font-display text-sm font-bold transition-all ${
              tab === 'low'
                ? 'bg-mustard text-ink shadow-retro-sm'
                : 'bg-paper text-ink hover:bg-cream'
            }`}
          >
            Low Stock (3)
          </button>
          <button
            onClick={() => setTab('all')}
            className={`rounded-full border-3 border-ink px-5 py-2 font-display text-sm font-bold transition-all ${
              tab === 'all'
                ? 'bg-mint text-ink shadow-retro-sm'
                : 'bg-paper text-ink hover:bg-cream'
            }`}
          >
            All Stock (6)
          </button>
          <button
            onClick={() => setTab('dead')}
            className={`rounded-full border-3 border-ink px-5 py-2 font-display text-sm font-bold transition-all ${
              tab === 'dead'
                ? 'bg-forest text-paper shadow-retro-sm'
                : 'bg-paper text-ink hover:bg-cream'
            }`}
          >
            Dead Stock (2)
          </button>
        </div>

        {/* Laptop + Overlapping Mobile Mockup */}
        <div className="relative mx-auto mt-10 max-w-6xl pb-8 lg:pb-0">
          {/* Laptop Mockup */}
          <div className="w-full lg:w-[76%]">
            <div className="rounded-t-[1.75rem] border-4 border-ink bg-forest-dark p-3 shadow-retro-lg sm:p-4">
              {/* Top Browser / App Bar */}
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-awning" />
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-mustard" />
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-mint" />
                </div>
                <div className="rounded-full border-2 border-mint/40 bg-forest px-3 py-0.5 text-[11px] font-bold text-mint">
                  <span className="inline-flex items-center gap-1">
                    <WifiOff className="h-3 w-3" /> Saved Offline
                  </span>
                </div>
              </div>

              {/* Laptop Screen Interior */}
              <div className="overflow-hidden rounded-2xl border-3 border-ink bg-cream p-3 sm:p-5">
                <div className="grid gap-4 md:grid-cols-12">
                  {/* Mini Sidebar */}
                  <div className="hidden rounded-2xl border-3 border-ink bg-check-forest p-3 text-paper md:col-span-3 md:flex md:flex-col md:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <KiranaMascot className="h-9 w-9 shrink-0" mood="wink" />
                        <div className="leading-tight">
                          <p className="font-display text-sm font-extrabold">REFILLO</p>
                          <p className="text-[10px] font-bold text-mint">Gupta Kirana</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-1.5 text-xs font-bold">
                        <div className="rounded-xl border-2 border-ink bg-mustard px-3 py-2 text-ink">
                          Dashboard
                        </div>
                        <div className="rounded-xl px-3 py-1.5 text-cream/90">All Stock</div>
                        <div className="rounded-xl px-3 py-1.5 text-cream/90">Quick Sale</div>
                        <div className="rounded-xl px-3 py-1.5 text-cream/90">Refill List</div>
                      </div>
                    </div>
                    <p className="text-[10px] font-bold text-mint/90">हिन्दी / ENG</p>
                  </div>

                  {/* Main Dashboard Area */}
                  <div className="md:col-span-9">
                    {/* 3 Stat Pills */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      <div className="rounded-2xl border-3 border-ink bg-mint p-3 text-center">
                        <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          108
                        </p>
                        <p className="text-[11px] font-extrabold text-ink/80">Sales Today</p>
                      </div>
                      <div className="rounded-2xl border-3 border-ink bg-mustard p-3 text-center">
                        <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          9
                        </p>
                        <p className="text-[11px] font-extrabold text-ink/80">Low Stock</p>
                      </div>
                      <div className="rounded-2xl border-3 border-ink bg-paper p-3 text-center">
                        <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          6
                        </p>
                        <p className="text-[11px] font-extrabold text-ink/80">Dead Stock</p>
                      </div>
                    </div>

                    {/* Stock Rows */}
                    <div className="mt-4 rounded-2xl border-3 border-ink bg-paper">
                      <div className="flex items-center justify-between border-b-2 border-ink/15 px-4 py-2.5">
                        <span className="font-display text-sm font-extrabold text-forest-dark">
                          {tab === 'low'
                            ? 'Low Stock • Reorder Soon'
                            : tab === 'dead'
                              ? 'Dead Stock • 45+ Days Slow'
                              : 'Shop Inventory'}
                        </span>
                        <span className="text-[11px] font-bold text-forest">Live Preview</span>
                      </div>
                      <div className="divide-y-2 divide-ink/10">
                        {filtered.map((item) => (
                          <div
                            key={item.name}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold text-ink">
                                {item.name}
                              </p>
                              <p className="text-[11px] font-semibold text-ink/60">{item.hi}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="text-xs font-extrabold tabular-nums text-ink">
                                ₹{item.price}
                              </span>
                              {item.status === 'low' && (
                                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mustard px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                                  <AlertTriangle className="h-3 w-3" /> {item.stock} left
                                </span>
                              )}
                              {item.status === 'ok' && (
                                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                                  <CheckCircle2 className="h-3 w-3" /> {item.stock} in stock
                                </span>
                              )}
                              {item.status === 'dead' && (
                                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-awning-soft px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                                  <TrendingDown className="h-3 w-3" /> {item.stock} slow
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Base */}
            <div className="mx-auto h-4 w-[104%] -translate-x-[2%] rounded-b-2xl border-4 border-t-0 border-ink bg-mustard shadow-retro" />
          </div>

          {/* Overlapping Mobile Mockup */}
          <div className="mx-auto mt-8 w-[260px] lg:absolute lg:bottom-2 lg:right-0 lg:mt-0 lg:w-[235px]">
            <div className="rounded-[2.2rem] border-4 border-ink bg-ink p-2.5 shadow-retro-lg">
              <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-cream/30" />
              <div className="rounded-[1.6rem] border-2 border-ink bg-check-forest p-3.5 text-paper">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-mint">Namaste!</p>
                    <p className="font-display text-lg font-extrabold leading-tight">
                      Gupta Kirana
                    </p>
                  </div>
                  <KiranaMascot className="h-11 w-11" mood="happy" />
                </div>

                <div className="mt-3 rounded-2xl border-3 border-ink bg-mustard p-3 text-ink">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider">
                    Refill Alert
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold tabular-nums">
                    9 items low
                  </p>
                  <p className="text-[11px] font-bold text-ink/80">Atta, Salt, Tea +6 more</p>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border-2 border-ink bg-mint p-2.5 text-ink">
                    <ShoppingBag className="h-4 w-4" strokeWidth={2.5} />
                    <p className="mt-1 font-display text-xs font-extrabold">Quick Sale</p>
                  </div>
                  <div className="rounded-xl border-2 border-ink bg-paper p-2.5 text-ink">
                    <Package className="h-4 w-4" strokeWidth={2.5} />
                    <p className="mt-1 font-display text-xs font-extrabold">Add Stock</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-[10px] font-extrabold text-ink">
                  <span>Home</span>
                  <span className="rounded-full bg-mustard px-2 py-0.5">Stock</span>
                  <span>Sale</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Button variant="forest" size="lg" onClick={() => navigate('/demo')}>
            Try the Live Interactive Demo <ArrowUpRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
}

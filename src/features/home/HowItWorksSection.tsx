import { ArrowDown, ArrowRight, ClipboardCheck, PackagePlus, ShoppingCart } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

const STEPS = [
  {
    num: '01',
    icon: PackagePlus,
    title: 'Add Stock',
    hindi: 'सामान जोड़ें',
    desc: 'Enter your items, current quantity, and the low-stock alert limit once.',
    bg: 'mint' as const,
  },
  {
    num: '02',
    icon: ShoppingCart,
    title: 'Record Sale',
    hindi: 'बिक्री दर्ज करें',
    desc: 'Tap items sold throughout the day. Your stock count updates instantly.',
    bg: 'mustard' as const,
  },
  {
    num: '03',
    icon: ClipboardCheck,
    title: 'Check Reorder',
    hindi: 'रीऑर्डर लिस्ट देखें',
    desc: 'Open REFILLO each evening to see exactly what to buy from your wholesaler.',
    bg: 'paper' as const,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b-4 border-ink bg-check-mint">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="paper" className="mb-4">
            How It Works
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-dark sm:text-5xl">
            3 simple steps. Every single day.
          </h2>
        </div>

        <div className="mt-12 grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="contents">
                <Card tone={step.bg} className="p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-3 border-ink bg-forest font-display text-lg font-extrabold text-mustard shadow-retro-sm">
                    {step.num}
                  </div>
                  <div className="mx-auto mt-4 flex h-14 w-14 items-center justify-center rounded-2xl border-3 border-ink bg-paper text-ink">
                    <Icon className="h-7 w-7" strokeWidth={2.5} />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-forest-dark">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-extrabold text-forest">{step.hindi}</p>
                  <p className="mt-3 text-sm font-semibold leading-relaxed text-ink/80">
                    {step.desc}
                  </p>
                </Card>

                {idx < STEPS.length - 1 && (
                  <div className="flex items-center justify-center">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-3 border-ink bg-paper text-ink shadow-retro-sm">
                      <ArrowRight className="hidden h-5 w-5 lg:block" strokeWidth={3} />
                      <ArrowDown className="block h-5 w-5 lg:hidden" strokeWidth={3} />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

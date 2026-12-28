import {
  BellRing,
  Boxes,
  Languages,
  TrendingDown,
  WifiOff,
  Zap,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

const FEATURES = [
  {
    icon: Boxes,
    title: 'Easy Stock Management',
    hindi: 'आसान स्टॉक मैनेजमेंट',
    desc: 'Add products in seconds with units like kg, pkt, strip, box, or piece. Adjust stock with one tap.',
    tone: 'paper' as const,
    iconBg: 'bg-mint',
  },
  {
    icon: Zap,
    title: 'Quick Sales Recording',
    hindi: 'तुरंत सेल एंट्री',
    desc: 'Tap items sold behind a busy counter—stock updates automatically without messy registers.',
    tone: 'mustard' as const,
    iconBg: 'bg-paper',
  },
  {
    icon: BellRing,
    title: 'Low Stock Alerts',
    hindi: 'कम स्टॉक अलर्ट',
    desc: 'Spot items running low early with bold yellow highlights and a ready-to-share refill list.',
    tone: 'forest' as const,
    iconBg: 'bg-mustard',
  },
  {
    icon: TrendingDown,
    title: 'Dead Stock Detection',
    hindi: 'धीमे बिकने वाला माल',
    desc: 'See which products haven’t moved in 30–60 days so your hard-earned cash isn’t stuck on shelves.',
    tone: 'paper' as const,
    iconBg: 'bg-awning-soft',
  },
  {
    icon: WifiOff,
    title: 'Offline Working',
    hindi: 'बिना इंटरनेट चले',
    desc: 'Built offline-first with IndexedDB and PWA caching. Works reliably in basements and patchy networks.',
    tone: 'mint' as const,
    iconBg: 'bg-paper',
  },
  {
    icon: Languages,
    title: 'Hindi + English',
    hindi: 'हिन्दी और अंग्रेज़ी',
    desc: 'Switch language anytime. Search products in English or Hindi—built for every shopkeeper and helper.',
    tone: 'cream' as const,
    iconBg: 'bg-mustard',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="border-b-4 border-ink bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="forest" className="mb-4">
            Everything a Dukaan Needs
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-dark sm:text-5xl">
            Zero clutter. Pure dukaan power.
          </h2>
          <p className="mt-4 text-base font-semibold text-ink/80 sm:text-lg">
            Designed so anyone who uses WhatsApp can manage inventory like a pro from day one.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            const isDark = feat.tone === 'forest';
            return (
              <Card key={feat.title} tone={feat.tone} interactive className="flex flex-col p-6">
                <div
                  className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border-3 border-ink shadow-retro-sm ${feat.iconBg} text-ink`}
                >
                  <Icon className="h-7 w-7" strokeWidth={2.5} />
                </div>

                <h3
                  className={`mt-5 font-display text-2xl font-extrabold leading-tight ${
                    isDark ? 'text-paper' : 'text-forest-dark'
                  }`}
                >
                  {feat.title}
                </h3>
                <p
                  className={`mt-1 text-xs font-extrabold tracking-wide ${
                    isDark ? 'text-mustard' : 'text-forest'
                  }`}
                >
                  {feat.hindi}
                </p>
                <p
                  className={`mt-3 text-sm font-semibold leading-relaxed ${
                    isDark ? 'text-cream/90' : 'text-ink/80'
                  }`}
                >
                  {feat.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

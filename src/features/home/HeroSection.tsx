import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export function HeroSection() {
  const { navigate } = useRouter();

  return (
    <section className="relative overflow-hidden border-b-4 border-ink bg-check-cream">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-14">
        {/* Top Retro Eyebrow Rule (inspired by reference screenshot header bar) */}
        <div className="mb-10 flex items-center justify-between border-b-3 border-ink pb-3">
          <span className="font-display text-sm font-extrabold tracking-tight text-forest-dark sm:text-base">
            Smart Stock. Simple Dukaan.
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest sm:text-xs">
            KIRANA &nbsp;/&nbsp; CHEMIST &nbsp;/&nbsp; HARDWARE
          </span>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy */}
          <div className="animate-pop-in text-center lg:col-span-6 lg:text-left">
            <Badge tone="mint" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" /> Offline-First • Hindi + English
            </Badge>

            <h1 className="font-display text-[2.7rem] font-extrabold leading-[1.03] tracking-tight text-forest-dark sm:text-6xl lg:text-[4.15rem]">
              Kya kam hai?
              <span className="mt-1 block text-forest">Pehle dekho.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-lg font-semibold leading-relaxed text-ink/85 sm:text-xl lg:mx-0">
              Your entire dukaan stock, now in your pocket. Simple, fast, and works even when the
              internet goes down.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <Button size="lg" variant="primary" onClick={() => navigate('/get-started')}>
                Start Managing Stock <ArrowRight className="h-5 w-5" strokeWidth={2.75} />
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/demo')}>
                <Play className="h-4 w-4 fill-forest text-forest" /> Explore Demo
              </Button>
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-wider text-forest">
              No credit card • No complicated training • 100% local data
            </p>
          </div>

          {/* Right Iconic Reference-Inspired "Namaste!" Card */}
          <div className="flex flex-col items-center lg:col-span-6">
            {/* Outer cream bezel mimicking the screenshot card */}
            <div className="w-full max-w-[490px] rounded-[2.25rem] border-4 border-ink bg-paper p-3.5 shadow-retro-lg sm:p-4">
              {/* Inner Forest Green Gingham Card */}
              <div className="rounded-[1.6rem] border-3 border-ink bg-check-forest p-5 text-paper sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-mint">Dukaan Saathi</p>
                    <h2 className="mt-0.5 font-display text-4xl font-extrabold tracking-tight text-paper sm:text-[2.6rem]">
                      Namaste!
                    </h2>
                  </div>
                  <div className="animate-float-slow shrink-0">
                    <KiranaMascot className="h-20 w-20 sm:h-24 sm:w-24" mood="happy" />
                  </div>
                </div>

                {/* 3 Signature Stat Tiles */}
                <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3.5">
                  <button
                    onClick={() => navigate('/demo')}
                    className="retro-hover rounded-2xl border-3 border-ink bg-mint px-2 py-4 text-center text-ink"
                  >
                    <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                      108
                    </p>
                    <p className="mt-1 text-[11px] font-extrabold leading-tight sm:text-xs">
                      Sales today
                    </p>
                  </button>

                  <button
                    onClick={() => navigate('/demo')}
                    className="retro-hover relative rounded-2xl border-4 border-awning bg-mustard px-2 py-4 text-center text-ink shadow-[0_0_0_2px_#172C22]"
                  >
                    <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                      9
                    </p>
                    <p className="mt-1 text-[11px] font-extrabold leading-tight sm:text-xs">
                      Low Stock
                    </p>
                  </button>

                  <button
                    onClick={() => navigate('/demo')}
                    className="retro-hover rounded-2xl border-3 border-ink bg-paper px-2 py-4 text-center text-ink"
                  >
                    <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                      6
                    </p>
                    <p className="mt-1 text-[11px] font-extrabold leading-tight sm:text-xs">
                      No Movement
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Iconic Pill Callout Below Card */}
            <button
              onClick={() => navigate('/demo')}
              className="retro-hover retro-press mt-6 inline-flex items-center gap-2 rounded-full border-4 border-ink bg-mustard px-8 py-3.5 font-display text-xl font-extrabold text-ink shadow-retro-md sm:text-2xl"
            >
              <span>9 cheezein kam hain</span>
              <ArrowRight className="h-5 w-5" strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

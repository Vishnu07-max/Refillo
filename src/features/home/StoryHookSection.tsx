import { KiranaMascot } from '../../components/brand/KiranaMascot';

export function StoryHookSection() {
  return (
    <section id="about" className="border-b-4 border-ink bg-check-mustard">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 md:py-20">
        <div className="mx-auto mb-8 flex max-w-3xl items-center justify-between border-b-3 border-ink pb-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
          <span>REFILLO</span>
          <span>REAL DUKAAN PROBLEM</span>
        </div>

        <h2 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-forest-dark sm:text-6xl">
          ₹60 ka atta
          <br />
          nahi tha.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-lg font-bold text-ink/85 sm:text-xl">
          One empty shelf costs more than one missed sale. Your regular customer walks to the next
          shop—and sometimes doesn’t come back.
        </p>

        <div className="mt-8 inline-flex flex-col items-center gap-4 sm:flex-row">
          <div className="animate-wiggle-soft">
            <KiranaMascot mood="surprised" className="h-24 w-24 sm:h-28 sm:w-28" />
          </div>
          <div className="retro-card max-w-sm rounded-3xl bg-paper px-6 py-4 text-left">
            <p className="font-display text-lg font-extrabold text-forest-dark">
              With REFILLO, you see low stock early.
            </p>
            <p className="mt-1 text-sm font-semibold text-ink/80">
              Before the shelf goes empty. Before the distributor leaves. Before your customer turns
              away.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

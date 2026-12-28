import { ArrowRight, Play } from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { KiranaMascot } from '../../components/brand/KiranaMascot';
import { Button } from '../../components/ui/Button';
import { FeaturesSection } from './FeaturesSection';
import { HeroSection } from './HeroSection';
import { HowItWorksSection } from './HowItWorksSection';
import { ProductPreviewSection } from './ProductPreviewSection';
import { StoryHookSection } from './StoryHookSection';

export function HomePage() {
  const { navigate } = useRouter();

  return (
    <main>
      <HeroSection />
      <StoryHookSection />
      <ProductPreviewSection />
      <FeaturesSection />
      <HowItWorksSection />

      {/* Bottom CTA Banner */}
      <section className="bg-check-cream">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 md:py-20">
          <div className="retro-card-lg rounded-[2rem] bg-check-forest px-6 py-12 text-center text-paper sm:px-12">
            <div className="mx-auto mb-5 w-fit animate-float-slow">
              <KiranaMascot mood="wink" className="h-24 w-24" />
            </div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Apni dukaan ko smart banao.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-base font-semibold text-cream/90 sm:text-lg">
              Start free, works offline, and keeps your stock ready for every customer who walks in.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="primary" onClick={() => navigate('/get-started')}>
                Start Managing Stock <ArrowRight className="h-5 w-5" strokeWidth={2.75} />
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate('/demo')}>
                <Play className="h-4 w-4 fill-forest text-forest" /> Explore Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

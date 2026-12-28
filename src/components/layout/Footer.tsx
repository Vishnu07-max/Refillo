import { Heart, ShieldCheck, WifiOff } from 'lucide-react';
import { useRouter } from '../../app/RouterContext';
import { RefilloLogo } from '../brand/RefilloLogo';

export function Footer() {
  const { navigate } = useRouter();

  return (
    <footer className="border-t-4 border-ink bg-forest-dark text-paper">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <RefilloLogo inverted showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/85">
              Built for Indian Kirana shops, chemists, hardware stores, and stationery shops. Know
              what is running low before the customer asks.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-mint/50 bg-forest px-3 py-1 text-xs font-bold text-mint">
                <WifiOff className="h-3.5 w-3.5" /> Offline-First
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-mustard/50 bg-forest px-3 py-1 text-xs font-bold text-mustard">
                <ShieldCheck className="h-3.5 w-3.5" /> Local IndexedDB
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-mustard">
              Explore
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm font-semibold text-cream/90">
              <li>
                <button onClick={() => navigate('/')} className="hover:text-mustard">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/', 'features')} className="hover:text-mustard">
                  Features
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/', 'how-it-works')} className="hover:text-mustard">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/', 'about')} className="hover:text-mustard">
                  About
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-mustard">
              Product
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm font-semibold text-cream/90">
              <li>
                <button onClick={() => navigate('/demo')} className="hover:text-mustard">
                  Live Demo
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/get-started')} className="hover:text-mustard">
                  Get Started
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/login')} className="hover:text-mustard">
                  Login
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-mustard">
              Made For
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Kirana किराना', 'Chemist केमिस्ट', 'Hardware हार्डवेयर', 'Stationery स्टेशनरी'].map(
                (shop) => (
                  <span
                    key={shop}
                    className="rounded-xl border-2 border-cream/25 bg-forest px-2.5 py-1 text-xs font-bold text-paper"
                  >
                    {shop}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t-2 border-cream/15 pt-6 text-xs font-semibold text-cream/75 sm:flex-row">
          <p>© {new Date().getFullYear()} REFILLO • Smart Stock. Simple Dukaan.</p>
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 fill-awning text-awning" /> for local Indian
            dukaandars
          </p>
        </div>
      </div>
    </footer>
  );
}

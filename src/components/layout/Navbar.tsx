import { Languages, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useRouter } from '../../app/RouterContext';
import { db, saveShopProfile } from '../../db/database';
import { RefilloLogo } from '../brand/RefilloLogo';
import { Button } from '../ui/Button';

export function Navbar() {
  const { route, navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const profile = useLiveQuery(() => db.profile.toCollection().first(), []);
  const lang = profile?.language ?? 'en';

  const toggleLanguage = async () => {
    await saveShopProfile({ language: lang === 'en' ? 'hi' : 'en' });
  };

  const go = (target: '/' | '/demo' | '/login' | '/get-started', section?: string) => {
    setOpen(false);
    navigate(target, section);
  };

  return (
    <header className="sticky top-0 z-50 border-b-3 border-ink bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => go('/')}
          className="rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          aria-label="Go to REFILLO Home"
        >
          <RefilloLogo />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          <button
            onClick={() => go('/')}
            className={`rounded-full px-4 py-2 font-display text-[15px] font-bold transition-colors ${
              route === '/' ? 'bg-mustard/70 text-ink border-2 border-ink' : 'text-ink hover:bg-cream-dark'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => go('/', 'features')}
            className="rounded-full px-4 py-2 font-display text-[15px] font-bold text-ink transition-colors hover:bg-cream-dark"
          >
            Features
          </button>
          <button
            onClick={() => go('/', 'about')}
            className="rounded-full px-4 py-2 font-display text-[15px] font-bold text-ink transition-colors hover:bg-cream-dark"
          >
            About
          </button>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={() => void toggleLanguage()}
            className="inline-flex items-center gap-1.5 rounded-full border-3 border-ink bg-paper px-3 py-1.5 font-display text-xs font-extrabold text-ink shadow-retro-sm hover:bg-mustard"
            aria-label="Switch language"
          >
            <Languages className="h-4 w-4 text-forest" />
            {lang === 'en' ? 'हिन्दी' : 'ENG'}
          </button>
          <Button variant="secondary" size="sm" onClick={() => go('/login')}>
            {lang === 'en' ? 'Login' : 'लॉगिन'}
          </Button>
          <Button variant="forest" size="sm" onClick={() => go('/get-started')}>
            {lang === 'en' ? 'Get Started' : 'शुरू करें'}
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border-3 border-ink bg-paper text-ink shadow-retro-sm md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" strokeWidth={2.5} /> : <Menu className="h-5 w-5" strokeWidth={2.5} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="border-t-3 border-ink bg-paper px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => go('/')}
              className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-left font-display font-bold"
            >
              Home
            </button>
            <button
              onClick={() => go('/', 'features')}
              className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-left font-display font-bold"
            >
              Features
            </button>
            <button
              onClick={() => go('/', 'about')}
              className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-left font-display font-bold"
            >
              About
            </button>
            <button
              onClick={() => {
                void toggleLanguage();
                setOpen(false);
              }}
              className="inline-flex items-center justify-between rounded-2xl border-2 border-ink bg-mustard/60 px-4 py-3 text-left font-display font-bold"
            >
              <span>{lang === 'en' ? 'Language / भाषा' : 'भाषा / Language'}</span>
              <span className="inline-flex items-center gap-1 text-sm font-extrabold">
                <Languages className="h-4 w-4" />
                {lang === 'en' ? 'हिन्दी' : 'English'}
              </span>
            </button>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <Button variant="secondary" size="md" onClick={() => go('/login')}>
                {lang === 'en' ? 'Login' : 'लॉगिन'}
              </Button>
              <Button variant="forest" size="md" onClick={() => go('/get-started')}>
                {lang === 'en' ? 'Get Started' : 'शुरू करें'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

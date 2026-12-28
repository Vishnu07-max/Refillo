import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from '../../app/RouterContext';
import { RefilloLogo } from '../brand/RefilloLogo';
import { Button } from '../ui/Button';

export function Navbar() {
  const { route, navigate } = useRouter();
  const [open, setOpen] = useState(false);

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
          <Button variant="secondary" size="sm" onClick={() => go('/login')}>
            Login
          </Button>
          <Button variant="forest" size="sm" onClick={() => go('/get-started')}>
            Get Started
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
            <div className="mt-2 grid grid-cols-2 gap-3">
              <Button variant="secondary" size="md" onClick={() => go('/login')}>
                Login
              </Button>
              <Button variant="forest" size="md" onClick={() => go('/get-started')}>
                Get Started
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

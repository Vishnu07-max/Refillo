import { KiranaMascot } from './KiranaMascot';

interface RefilloLogoProps {
  inverted?: boolean;
  showTagline?: boolean;
}

export function RefilloLogo({ inverted = false, showTagline = false }: RefilloLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl border-3 border-ink shadow-retro-sm ${
          inverted ? 'bg-mustard' : 'bg-forest'
        }`}
      >
        <KiranaMascot className="h-8 w-8" mood="happy" />
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-2xl font-extrabold tracking-tight ${
            inverted ? 'text-paper' : 'text-forest-dark'
          }`}
        >
          REFILLO
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[11px] font-bold tracking-wide ${
              inverted ? 'text-mint' : 'text-forest'
            }`}
          >
            Smart Stock. Simple Dukaan.
          </span>
        )}
      </div>
    </div>
  );
}

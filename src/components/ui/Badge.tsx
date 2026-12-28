import type { ReactNode } from 'react';

type BadgeTone = 'mustard' | 'mint' | 'forest' | 'paper' | 'awning';

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  mustard: 'bg-mustard text-ink',
  mint: 'bg-mint text-ink',
  forest: 'bg-forest text-paper',
  paper: 'bg-paper text-ink',
  awning: 'bg-awning text-paper',
};

export function Badge({ tone = 'paper', className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-retro-sm ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

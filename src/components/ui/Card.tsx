import type { HTMLAttributes, ReactNode } from 'react';

type CardTone = 'paper' | 'cream' | 'forest' | 'mustard' | 'mint' | 'dark';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  interactive?: boolean;
  children: ReactNode;
}

const toneClasses: Record<CardTone, string> = {
  paper: 'bg-paper text-ink',
  cream: 'bg-cream text-ink',
  forest: 'bg-check-forest text-paper',
  mustard: 'bg-mustard text-ink',
  mint: 'bg-mint text-ink',
  dark: 'bg-forest-dark text-paper',
};

export function Card({
  tone = 'paper',
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-3xl border-3 border-ink shadow-retro ${toneClasses[tone]} ${
        interactive ? 'retro-hover cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

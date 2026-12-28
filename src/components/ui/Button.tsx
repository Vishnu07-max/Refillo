import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'forest' | 'secondary' | 'mint' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-mustard text-ink border-3 border-ink shadow-retro hover:bg-mustard-deep hover:-translate-y-0.5 hover:shadow-retro-md',
  forest:
    'bg-forest text-paper border-3 border-ink shadow-retro hover:bg-forest-light hover:-translate-y-0.5 hover:shadow-retro-md',
  secondary:
    'bg-paper text-ink border-3 border-ink shadow-retro hover:bg-cream hover:-translate-y-0.5 hover:shadow-retro-md',
  mint:
    'bg-mint text-ink border-3 border-ink shadow-retro hover:bg-mint-soft hover:-translate-y-0.5 hover:shadow-retro-md',
  ghost:
    'bg-transparent text-ink border-2 border-transparent hover:bg-cream-dark/70 hover:border-ink/20',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-2.5 text-[15px]',
  lg: 'px-7 py-3.5 text-base sm:text-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-display font-bold tracking-tight transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-retro-sm disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

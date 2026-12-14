import type { ReactNode } from 'react';

type CardVariant = 'default' | 'tip' | 'premium';

// Variants instead of className overrides: two Tailwind utilities for the same property
// do not reliably override each other by order in the class attribute.
const variantClasses: Record<CardVariant, string> = {
  default: 'border-transparent bg-surface shadow-card',
  tip: 'border-transparent bg-accent-50 text-accent-900',
  /* The one dark card per page (the key figure): black, as the mark. */
  premium: 'border-transparent bg-night text-white shadow-float',
};

interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  /** `compact` for a card that holds one line, such as a key figure. */
  padding?: 'normal' | 'compact';
  className?: string;
}

export function Card({
  children,
  variant = 'default',
  padding = 'normal',
  className = '',
}: CardProps) {
  const inner = padding === 'compact' ? 'px-4 py-3' : 'p-5';
  return (
    <div className={`rounded-2xl border ${inner} ${variantClasses[variant]} ${className}`}>
      {children}
    </div>
  );
}

import type { ReactNode } from 'react';

interface EyebrowProps {
  children: ReactNode;
  tone: 'light' | 'dark';
  className?: string;
}

/** Small uppercase label (CURRENT CONDITIONS, WEATHER FORECAST, HIGH / LOW). */
export function Eyebrow({ children, tone, className = '' }: EyebrowProps) {
  const color = tone === 'light' ? 'text-surface/60' : 'text-slate/82';
  return <p className={`text-caption font-medium tracking-eyebrow whitespace-nowrap uppercase ${color} ${className}`}>{children}</p>;
}

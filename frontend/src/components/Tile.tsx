import type { ReactNode } from 'react';

interface TileProps {
  children: ReactNode;
  /** "inset" is the light recessed tile; "navy" is the dark hotline tile. */
  tone?: 'inset' | 'navy';
  className?: string;
}

/** Rounded inner row used inside dashboard cards (hotlines, incidents, evacuation centers). */
export function Tile({ children, tone = 'inset', className = '' }: TileProps) {
  const toneClass = tone === 'navy' ? 'bg-navy text-white' : 'bg-surface text-ink';
  return (
    <div className={`flex items-center rounded-card border border-black/4 shadow-inset ${toneClass} ${className}`}>
      {children}
    </div>
  );
}

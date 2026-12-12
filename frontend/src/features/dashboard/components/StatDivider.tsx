interface StatDividerProps {
  className?: string;
}

/** Thin translucent divider used inside the weather card. */
export function StatDivider({ className = '' }: StatDividerProps) {
  return <span aria-hidden className={`w-px shrink-0 rounded-card bg-white/50 ${className}`} />;
}

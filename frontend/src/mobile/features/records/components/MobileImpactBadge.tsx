import { IMPACT_LABELS } from '../../../../data/records';
import type { ImpactLevel } from '../../../../types/dashboard';

/** Same colours as the desktop impact chip. */
const TONES: Record<ImpactLevel, string> = {
  high: 'bg-impact-high text-white',
  moderate: 'bg-impact-moderate text-impact-moderate-ink',
  low: 'bg-impact-low text-impact-low-ink',
};

const SIZES = {
  /** List rows. */
  sm: 'h-5.5 px-4.25 text-mobile-fine',
  /** Popup, larger for reading. */
  lg: 'h-8 w-40 px-4.25 text-sm',
} as const;

/** Rounded impact chip (High / Moderate / Low). */
export function MobileImpactBadge({ impact, size = 'sm' }: { impact: ImpactLevel; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-panel font-heading font-semibold tracking-[-0.02em] whitespace-nowrap ${TONES[impact]} ${SIZES[size]}`}
    >
      <span className="opacity-85">{IMPACT_LABELS[impact]}</span>
    </span>
  );
}

import { IMPACT_LABELS } from '../../../data/records';
import type { ImpactLevel } from '../../../types/dashboard';

interface ImpactBadgeProps {
  impact: ImpactLevel;
  /** sm: list rows. lg: detail panel. */
  size?: 'sm' | 'lg';
}

const TONES: Record<ImpactLevel, string> = {
  high: 'bg-impact-high text-white',
  moderate: 'bg-impact-moderate text-impact-moderate-ink',
  low: 'bg-impact-low text-impact-low-ink',
};

const SIZES = {
  sm: 'h-7.75 px-4.25 font-heading text-body',
  lg: 'h-9.25 w-57 px-4.25 font-sans text-body leading-7.5',
} as const;

/** Rounded impact chip (High / Moderate / Low). */
export function ImpactBadge({ impact, size = 'sm' }: ImpactBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-tab font-semibold tracking-[-0.02em] whitespace-nowrap ${TONES[impact]} ${SIZES[size]}`}
    >
      <span className={size === 'lg' ? 'opacity-85' : undefined}>{IMPACT_LABELS[impact]}</span>
    </span>
  );
}

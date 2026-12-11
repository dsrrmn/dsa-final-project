import { SUBMITTED_BANNERS } from '../../../data/incidentReport';
import type { IncidentPriority } from '../types';

/** Banner tones. Figma draws the fill and border at 60% opacity; the text stays solid. */
const TONES: Record<IncidentPriority, string> = {
  critical: 'bg-banner-critical/60 border-banner-critical-line/60 text-banner-critical-ink',
  high: 'bg-banner-high/60 border-warning/60 text-banner-high-ink',
  medium: 'bg-banner-medium/60 border-banner-medium-line/60 text-banner-medium-ink',
  low: 'bg-banner-low/60 border-banner-low-line/60 text-banner-low-ink',
};

/** The only part of the Submitted popup that changes with priority. */
export function PriorityBanner({ priority }: { priority: IncidentPriority }) {
  const { text, icon } = SUBMITTED_BANNERS[priority];
  return (
    <p className={`flex min-h-control w-full items-center gap-2 rounded-pill border px-row-x type-row-title font-bold shadow-chip-sm ${TONES[priority]}`}>
      <img src={icon} alt="" className="size-6" />
      {text}
    </p>
  );
}

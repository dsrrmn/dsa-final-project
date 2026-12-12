import { PRIORITY_META, priorityCardTitle, type SubCategory } from '../../../data/incidentTriage';
import type { IncidentPriority } from '../types';

/** Border and heading colour per priority. Critical and Medium follow Figma; High and Low use the same badge colours. */
const TONES: Record<IncidentPriority, { border: string; title: string; eyebrow: string }> = {
  critical: { border: 'border-priority-critical', title: 'text-priority-critical', eyebrow: 'text-navy' },
  high: { border: 'border-warning', title: 'text-banner-high-ink', eyebrow: 'text-primary' },
  medium: { border: 'border-primary', title: 'text-navy', eyebrow: 'text-primary' },
  low: { border: 'border-success', title: 'text-success-deep', eyebrow: 'text-primary' },
};

/** "AUTO-ASSIGNED PRIORITY LEVEL" card (Figma: <CATEGORY> AUTO-ASSIGNED PRIORITY LEVEL components). */
export function AutoPriorityCard({ item }: { item: SubCategory }) {
  const tone = TONES[item.priority];
  return (
    <section
      aria-live="polite"
      aria-label="Auto-assigned priority level"
      className={`flex items-center gap-section rounded-search border bg-card p-card ${tone.border}`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={`type-eyebrow ${tone.eyebrow}`}>AUTO-ASSIGNED PRIORITY LEVEL</p>
        <p className={`font-heading text-card-title ${tone.title}`}>{priorityCardTitle(item)}</p>
        <p className="type-subtitle">Basis: {item.basis}</p>
      </div>
      <span className="flex h-control-compact shrink-0 items-center justify-center gap-2 rounded-pill bg-ink-soft px-row-x type-caption font-medium text-white">
        <span className="size-3 rounded-full bg-success" />
        {PRIORITY_META[item.priority].sla}
      </span>
    </section>
  );
}

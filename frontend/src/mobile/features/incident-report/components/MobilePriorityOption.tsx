import type { PriorityChoice } from '../../../../data/incidentReport';
import type { IncidentPriority } from '../../../../features/incident-report/types';

interface MobilePriorityOptionProps {
  choice: PriorityChoice;
  selected?: boolean;
  onSelect?: (value: IncidentPriority) => void;
}

const SELECTED_STYLES: Record<IncidentPriority, string> = {
  critical: 'border-priority-high-border bg-priority-high/30 ring-2 ring-exit/30',
  high: 'border-warning bg-warning/15 ring-2 ring-warning/30',
  medium: 'border-primary bg-primary/15 ring-2 ring-primary/30',
  low: 'border-success bg-success/15 ring-2 ring-success/30',
};

/** Interactive mobile priority card. */
export function MobilePriorityOption({ choice, selected = false, onSelect }: MobilePriorityOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect?.(choice.value)}
      className={`flex h-mobile-priority cursor-pointer items-center gap-1 rounded-pill border pr-2.5 pl-3 text-left shadow-chip-sm transition ${
        selected
          ? SELECTED_STYLES[choice.value]
          : 'border-field-border/60 bg-white/60 hover:bg-white'
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-mobile-priority font-bold whitespace-nowrap text-navy">{choice.label}</span>
        <span className="text-xs leading-3.75 text-placeholder">{choice.description}</span>
      </span>
      <img src={choice.icon} alt="" className="mb-2.5 size-6 shrink-0 self-end" />
    </button>
  );
}

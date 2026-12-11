import type { CategoryChoice } from '../../../../data/incidentReport';
import type { IncidentCategory } from '../../../../features/incident-report/types';

/** Mobile size of each desktop category icon, scaled the same way so the icons keep their proportions. */
const ICON_CLASS: Record<IncidentCategory, string> = {
  fire: 'h-5.25 w-4',
  crime: 'size-8.25 -my-1.5',
  medical: 'size-5.75',
  rescue: 'size-6',
  utility: 'size-6.75',
  other: 'size-5.75',
};

interface MobileCategoryOptionProps {
  choice: CategoryChoice;
  selected?: boolean;
  onSelect?: (value: IncidentCategory) => void;
}

/** Interactive mobile incident category tile. */
export function MobileCategoryOption({ choice, selected = false, onSelect }: MobileCategoryOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect?.(choice.value)}
      className={`flex h-mobile-category cursor-pointer items-center justify-center gap-1.5 rounded-pill border text-xs font-bold shadow-chip transition ${
        selected
          ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/30'
          : 'border-field-border bg-white text-navy hover:border-primary/60'
      }`}
    >
      <img src={choice.icon} alt="" className={ICON_CLASS[choice.value]} />
      {choice.label}
    </button>
  );
}

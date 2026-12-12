import chevronIcon from '../../../assets/records/chevron.svg';
import { DISASTER_TYPE_LABELS } from '../../../data/records';
import type { TyphoonRecord } from '../../../types/dashboard';
import { ImpactBadge } from './ImpactBadge';

interface TyphoonRecordItemProps {
  record: TyphoonRecord;
  selected: boolean;
  onSelect: () => void;
}

/** Selectable typhoon row. There is no detail screen (flow doc, screen 6). */
export function TyphoonRecordItem({ record, selected, onSelect }: TyphoonRecordItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="group flex w-full cursor-pointer items-center gap-5 text-left"
    >
      <img src={record.image} alt="" className="size-37.5 shrink-0 rounded-pill object-cover" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={`font-heading text-card-title font-bold transition-colors ${
            selected ? 'text-ink' : 'text-placeholder group-hover:text-ink'
          }`}
        >
          {record.name}
        </span>
        <span className="truncate font-display text-label leading-7.25 text-black/50">
          {record.date} • {DISASTER_TYPE_LABELS[record.disasterType]} • Affected: {record.affectedAreas}
        </span>
        {record.impact && <span>
          <ImpactBadge impact={record.impact} />
        </span>}
      </span>
      <img src={chevronIcon} alt="" className={`size-icon-md shrink-0 ${selected ? '' : 'opacity-70'}`} />
    </button>
  );
}

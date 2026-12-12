import chevronIcon from '../../../../assets/records/chevron.svg';
import { DISASTER_TYPE_LABELS } from '../../../../data/records';
import type { TyphoonRecord } from '../../../../types/dashboard';
import { MobileImpactBadge } from './MobileImpactBadge';

interface MobileTyphoonRecordItemProps {
  record: TyphoonRecord;
  /** The newest record is darker, like the selected row on desktop. */
  highlighted: boolean;
  onOpen: () => void;
}

/** Typhoon row. Tapping it opens the details popup. */
export function MobileTyphoonRecordItem({ record, highlighted, onOpen }: MobileTyphoonRecordItemProps) {
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" className="group flex w-full cursor-pointer items-center gap-2.5 text-left">
      <img src={record.image} alt="" className="size-mobile-record-photo shrink-0 rounded-mobile-record object-cover" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={`truncate font-heading text-mobile-record-title font-bold ${
            highlighted ? 'text-ink' : 'text-placeholder group-hover:text-ink'
          }`}
        >
          {record.name}
        </span>
        <span className="truncate font-display text-mobile-fine text-black/50">
          {record.date} • {DISASTER_TYPE_LABELS[record.disasterType]} • Affected: {record.affectedAreas}
        </span>
        {record.impact && <span className="mt-0.5">
          <MobileImpactBadge impact={record.impact} />
        </span>}
      </span>
      <img src={chevronIcon} alt="" className="size-mobile-icon-xs shrink-0" />
    </button>
  );
}

import courtIcon from '../../../assets/evacuation/court.svg';
import homeIcon from '../../../assets/evacuation/home.svg';
import schoolIcon from '../../../assets/evacuation/school.svg';
import { useCenterPlans } from '../../../lib/evacuationCenters';
import type { EvacuationCenter } from '../../../types/dashboard';
import type { CenterKind } from '../../../types/evacuation';
import { CAPACITY_STYLES, capacityStatus } from '../capacityStatus';
import { AmenityIcons } from './AmenityIcons';
import { CapacityBar } from './CapacityBar';

const KIND_ICONS: Record<CenterKind, string> = { court: courtIcon, hall: homeIcon, school: schoolIcon };

interface EvacuationCenterItemProps {
  center: EvacuationCenter;
  selected: boolean;
  onSelect: () => void;
}

/** Selectable evacuation center row with capacity and planning details (Figma 2245:10400). */
export function EvacuationCenterItem({ center, selected, onSelect }: EvacuationCenterItemProps) {
  const plan = useCenterPlans()[center.id];
  const status = plan ? capacityStatus(plan) : null;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full cursor-pointer flex-col gap-2 rounded-xl px-row-x py-row-y text-left text-ink-soft transition-colors ${
        selected ? 'bg-primary/10' : 'hover:bg-surface'
      }`}
    >
      <span className="flex gap-4">
        <span className="flex size-8 shrink-0 items-start justify-center pt-0.5">
          <img src={KIND_ICONS[plan?.kind ?? 'hall']} alt="" className="max-h-8 max-w-8" />
        </span>
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="text-base leading-tight font-bold">{center.name}</span>
          <span className="type-body leading-none tabular-nums">
            {center.address} · {center.distanceKm.toFixed(center.distanceKm < 1 ? 2 : 1)} km
          </span>
          {status && (
            <span
              className={`mt-0.5 w-fit rounded-pill px-2 py-0.5 text-xs font-semibold ${CAPACITY_STYLES[status.level].pill} ${CAPACITY_STYLES[status.level].ink}`}
            >
              {status.label}
            </span>
          )}
        </span>
      </span>
      <span className="flex flex-col gap-2 pl-6">
        {plan && (
          <>
            <CapacityBar plan={plan} />
            <span className="text-2xs leading-tight">Coverage: {plan.coverage}</span>
            <span className="text-2xs leading-tight">Planning Area: {plan.planningArea}</span>
          </>
        )}
        <span className="mt-0.5">
          <AmenityIcons amenities={center.amenities} />
        </span>
      </span>
    </button>
  );
}

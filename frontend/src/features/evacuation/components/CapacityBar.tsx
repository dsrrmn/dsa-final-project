import type { CenterPlan } from '../../../types/evacuation';
import { CAPACITY_STYLES, capacityStatus } from '../capacityStatus';

interface CapacityBarProps {
  plan: CenterPlan;
}

/** Evacuee count, occupancy bar and percent for one center (Figma 2206:7187). */
export function CapacityBar({ plan }: CapacityBarProps) {
  const { percent, level } = capacityStatus(plan);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-inv-2xs leading-none">
        {plan.evacuees} / {plan.capacity} evacuees ({plan.families} families admitted)
      </span>
      <span className="flex items-center gap-3">
        <span
          role="progressbar"
          aria-valuenow={Math.min(percent, 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Occupancy"
          className="h-1.5 w-60 overflow-hidden rounded-full bg-capacity-track"
        >
          <span
            className={`block h-full rounded-full ${CAPACITY_STYLES[level].bar}`}
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </span>
        <span className="text-2xs leading-none">{percent}%</span>
      </span>
    </div>
  );
}

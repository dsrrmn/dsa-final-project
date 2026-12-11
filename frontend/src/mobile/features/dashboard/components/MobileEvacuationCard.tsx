import { Card } from '../../../../components/Card';
import { EvacuationStatusBadge } from '../../../../features/evacuation/components/EvacuationStatusBadge';
import { useEvacuationCenters } from '../../../../lib/evacuationCenters';
import { MOBILE_LIST_ITEM } from './listItemStyles';

/** Nearest Evacuation card (Figma Card / Nearest evacuation 1710:14883). Entries have no detail screen. */
export function MobileEvacuationCard() {
  const centers = useEvacuationCenters();

  return (
    <Card title="Nearest evacuation" variant="mobile" bodyClassName="p-4">
      <ul className="flex flex-col gap-2.5">
        {centers.map((center) => (
          <li key={center.id} className={`flex min-h-16 items-center justify-between gap-3 px-4 py-2 ${MOBILE_LIST_ITEM}`}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-base font-bold text-ink-soft">{center.name}</span>
              <span className="truncate text-xs text-muted">
                {center.coverageArea} · {center.evacuees}/{center.capacity} evacuees
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <EvacuationStatusBadge isFull={center.isFull} compact />
              <span className="text-sm font-bold text-primary">{center.distanceKm} km</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

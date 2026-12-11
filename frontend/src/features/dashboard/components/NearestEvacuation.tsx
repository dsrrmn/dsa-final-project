import { Card } from '../../../components/Card';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { EvacuationStatusBadge } from '../../evacuation/components/EvacuationStatusBadge';

export function NearestEvacuation() {
  const centers = useEvacuationCenters();

  return (
    <Card title="Nearest evacuation" className="min-h-evac-panel" bodyClassName="px-5 pt-3.5 pb-3.5">
      <ul className="grid grid-cols-2 gap-x-2.75 gap-y-1.25">
        {centers.map((center) => (
          <li
            key={center.id}
            className="flex items-center justify-between gap-3 rounded-tile border border-black/4 bg-surface px-row-x py-2 shadow-inset-sm"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm leading-tight font-bold text-ink-soft">{center.name}</span>
              <span className="truncate text-xs leading-tight text-muted">
                {center.coverageArea} · {center.evacuees}/{center.capacity} evacuees
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <EvacuationStatusBadge isFull={center.isFull} compact />
              <span className="font-heading text-card-title text-primary tabular-nums">{center.distanceKm} km</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

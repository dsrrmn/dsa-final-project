import type { ManagedCenter } from '../../../lib/evacuationCenters';
import { EvacuationStatusBadge } from '../../evacuation/components/EvacuationStatusBadge';

interface NearestEvacuationRowProps {
  center: ManagedCenter;
  /** Inset shadow and padding of the list item (desktop and mobile differ slightly). */
  className?: string;
}

/**
 * One center in the Nearest Evacuation card, shared by the desktop and mobile dashboards.
 * Level 1: name and Available/Full status. Level 2: coverage area. Level 3: occupancy and distance.
 */
export function NearestEvacuationRow({ center, className = '' }: NearestEvacuationRowProps) {
  return (
    <li className={`flex min-w-0 flex-col gap-1 rounded-tile border border-black/4 bg-surface px-row-x py-3 ${className}`}>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 font-heading text-body leading-snug font-bold text-ink">{center.name}</span>
        <span className="mt-0.5 shrink-0">
          <EvacuationStatusBadge isFull={center.isFull} compact />
        </span>
      </span>
      <span className="truncate type-caption text-muted">{center.coverageArea}</span>
      <span className="mt-1 flex items-center justify-between gap-3 type-caption tabular-nums">
        <span className="text-muted">
          <span className={`font-bold ${center.isFull ? 'text-danger' : 'text-ink'}`}>
            {center.evacuees} / {center.capacity}
          </span>{' '}
          evacuees
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-primary">
          <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 fill-current">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </svg>
          {center.distanceKm} km away
        </span>
      </span>
    </li>
  );
}

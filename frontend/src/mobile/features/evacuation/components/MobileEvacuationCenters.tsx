import { useId, useState } from 'react';
import arrowDownIcon from '../../../../assets/records/arrow-down.svg';
import type { RoutedCenter } from '../../../../types/evacuation';
import { MobileEvacuationCenterItem } from './MobileEvacuationCenterItem';

interface MobileEvacuationCentersProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** White sheet with a collapsible list of the evacuation centers, nearest first. Open at first, as in Figma. */
export function MobileEvacuationCenters({ centers: routed, selectedId, onSelect }: MobileEvacuationCentersProps) {
  const [open, setOpen] = useState(true);
  const listId = useId();
  const centers = routed;
  const fullCount = centers.filter((c) => c.isFull).length;

  return (
    <section className="rounded-slide bg-white shadow-mobile-sheet">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-center justify-between py-3.5 pr-3.5 pl-4.5 text-base font-bold text-navy"
        >
          <span>
            Evacuation Centers{' '}
            <span className="ml-1 text-xs font-semibold text-danger">({fullCount} Full)</span>
          </span>
          <img src={arrowDownIcon} alt="" className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      {open && (
        <ul id={listId} className="flex max-h-mobile-evac-list flex-col gap-3 overflow-y-auto pr-3 pb-4 pl-3.5">
          {centers.map((center) => (
            <li key={center.id}>
              <MobileEvacuationCenterItem
                center={center}
                selected={center.id === selectedId}
                onSelect={() => onSelect(center.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

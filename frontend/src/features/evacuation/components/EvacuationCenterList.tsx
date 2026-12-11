import type { RoutedCenter } from '../../../types/evacuation';
import { EvacuationCenterItem } from './EvacuationCenterItem';

interface EvacuationCenterListProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** White panel listing the evacuation centers, nearest first (Figma 142:103). */
export function EvacuationCenterList({ centers, selectedId, onSelect }: EvacuationCenterListProps) {
  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3 rounded-panel bg-white p-card shadow-soft">
      <h2 className="text-xl font-bold text-navy">Evacuation Centers</h2>
      <ul className="flex min-h-0 flex-1 flex-col gap-row-gap overflow-y-auto">
        {centers.map((center) => (
          <li key={center.id}>
            <EvacuationCenterItem center={center} selected={center.id === selectedId} onSelect={() => onSelect(center.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

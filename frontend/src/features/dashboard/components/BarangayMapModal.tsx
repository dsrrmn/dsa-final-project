import { useId } from 'react';
import { ExitTab } from '../../../components/ExitTab';
import { Modal } from '../../../components/Modal';
import { BarangayMapView } from '../map/BarangayMapView';

interface BarangayMapModalProps {
  onExit: () => void;
}

/**
 * Main Dashboard - Open Barangay Map (Figma 729:3662): the same map, enlarged, over the dashboard.
 * The expand icon is left out here: in the prototype it only reopens this screen (SELF-LOOP).
 */
export function BarangayMapModal({ onExit }: BarangayMapModalProps) {
  const titleId = useId();
  return (
    <Modal onClose={onExit} labelledBy={titleId} blurBackdrop={false}>
      <div className="relative my-6 mr-exit-tab">
        <section className="flex h-modal-h w-modal flex-col overflow-hidden rounded-modal bg-paper shadow-modal">
          <header className="flex h-18 shrink-0 items-center border-b border-navy pl-19">
            <h2 id={titleId} className="text-navy uppercase font-heading text-display">
              Barangay map
            </h2>
          </header>
          <div className="min-h-0 flex-1">
            <BarangayMapView size="expanded" />
          </div>
        </section>
        <ExitTab onExit={onExit} className="absolute top-18.25 left-full" />
      </div>
    </Modal>
  );
}

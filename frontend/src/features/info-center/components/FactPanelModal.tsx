import { Modal } from '../../../components/Modal';
import type { AwarenessFact } from '../../../types/infoCenter';
import { FactPanel } from './FactPanel';
import { InfoPanel } from './InfoPanel';

interface FactPanelModalProps {
  fact: AwarenessFact;
  onClose: () => void;
}

const TITLE_ID = 'disaster-facts-title';

/** Disaster facts pop-up opened from a Disaster Awareness carousel slide ("Typhoon Facts", ...). */
export function FactPanelModal({ fact, onClose }: FactPanelModalProps) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted closeOnBackdrop contained>
      {(close) => (
        <InfoPanel titleId={TITLE_ID} title={fact.panelTitle} onClose={close} bodyClassName="pt-6 pr-6.75 pb-5.5 pl-6.75">
          <FactPanel fact={fact} />
        </InfoPanel>
      )}
    </Modal>
  );
}

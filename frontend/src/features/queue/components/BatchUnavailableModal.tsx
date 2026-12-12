import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';

const TITLE_ID = 'batch-unavailable-title';

interface BatchUnavailableModalProps {
  /** closed: the admin closed registration. full: the batch reached its capacity. */
  reason: 'closed' | 'full';
  batchNumber?: number;
  onClose: () => void;
}

/** Shown instead of the request form when registration is closed or the current batch is full. */
export function BatchUnavailableModal({ reason, batchNumber, onClose }: BatchUnavailableModalProps) {
  const batch = batchNumber != null ? `Batch ${String(batchNumber).padStart(2, '0')}` : 'This batch';
  const title = reason === 'full' ? `${batch} is full` : 'Registration is closed';
  const body =
    reason === 'full'
      ? 'All relief goods for this batch have been reserved. Please wait for the next release / batch. Watch the dashboard for the Register Now banner.'
      : 'Relief goods registration is not open right now. Please wait for the next release / batch. Watch the dashboard for the Register Now banner.';

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} closeOnBackdrop>
      <div className="flex w-request-done flex-col items-center rounded-feature bg-white px-10 pt-10 pb-9 text-center font-display shadow-modal">
        <span aria-hidden className="flex size-24 items-center justify-center rounded-full bg-warning/30 text-6xl font-bold text-navy">
          !
        </span>
        <h2 id={TITLE_ID} className="mt-6 text-black font-heading text-display">
          {title}
        </h2>
        <p className="mt-3 text-body leading-snug text-popup-muted">{body}</p>
        <Button variant="darken" size="bare" onClick={onClose} className="mt-8 h-15 w-60 rounded-aid type-button">
          OK
        </Button>
      </div>
    </Modal>
  );
}

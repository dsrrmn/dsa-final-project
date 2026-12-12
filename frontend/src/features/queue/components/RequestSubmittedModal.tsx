import checkIcon from '../../../assets/incident-report/check-circle.svg';
import copyIcon from '../../../assets/incident-report/copy.svg';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { ReferenceNumberBox } from '../../../components/ReferenceNumberBox';
import { useCopyFeedback } from '../../../lib/useCopyFeedback';
import type { SubmitResult } from '../../../services/reliefRequests';

interface RequestSubmittedModalProps {
  /** What the backend saved: reference number, queue number and priority. */
  result: SubmitResult;
  onDone: () => void;
}

const PRIORITY_BANNER: Record<string, { label: string; className: string }> = {
  HIGH: { label: 'High Priority', className: 'border-priority-high-border bg-priority-high' },
  MEDIUM: { label: 'Medium Priority', className: 'border-warning bg-warning/35' },
  LOW: { label: 'Regular Priority', className: 'border-panel-grey bg-card' },
};

/** "Request Submitted!" popup over Queue (Figma 1541:4831). Shows the saved numbers and priority. */
export function RequestSubmittedModal({ result, onDone }: RequestSubmittedModalProps) {
  const { copied, copy } = useCopyFeedback(result.referenceNumber);
  const banner = PRIORITY_BANNER[result.priorityLevel?.toUpperCase()] ?? PRIORITY_BANNER.LOW;

  return (
    <Modal onClose={onDone} labelledBy="request-submitted-title">
      <div className="flex w-request-done flex-col items-center rounded-feature bg-white px-8 pt-9.75 pb-10.5 font-display shadow-modal backdrop-blur-2xl">
        <img src={checkIcon} alt="" className="size-28" />
        <h2 id="request-submitted-title" className="mt-6 text-black font-heading text-display">
          Request Submitted!
        </h2>
        <p className="mt-2.5 w-104 text-center text-body leading-tight text-popup-muted">
          Please save your queueing and reference numbers below.
        </p>
        <p
          className={`mt-4 flex h-13.5 w-full items-center justify-center rounded-panel border text-button font-bold text-navy ${banner.className}`}
        >
          {banner.label}
        </p>
        <div className="mt-8 grid w-full grid-cols-2 gap-x-6 gap-y-8.25">
          <ReferenceNumberBox size="lg" label="QUEUEING NUMBER" value={result.queueNumber == null ? '—' : String(result.queueNumber)} />
          <ReferenceNumberBox size="lg" label="REFERENCE NUMBER" value={result.referenceNumber} />
          <p className="col-span-2 -mt-4 text-center text-body leading-snug text-popup-muted">
            Your queueing number is your current place in line. Higher-priority households are served first, so it
            may move back if one joins. Search your name on this page anytime to check it. Keep your reference
            number. The barangay staff use it to find your request.
          </p>
          <Button variant="muted" size="bare" onClick={copy} className="h-17.25 gap-3 rounded-aid type-button">
            <img src={copyIcon} alt="" className="size-7.5" />
            {copied ? 'Copied!' : 'Copy Reference'}
          </Button>
          <Button variant="darken" size="bare" onClick={onDone} className="h-17.25 rounded-aid type-button">
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

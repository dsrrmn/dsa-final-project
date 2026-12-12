import scheduleIcon from '../../../../assets/queue/public/schedule.svg';
import siteIcon from '../../../../assets/queue/public/site.svg';
import type { QueueEntry } from '../../../../data/queue';
import { PublicPriorityPill } from './PublicPriorityPill';
import { rowReference } from './rowReference';

interface PublicQueueRowProps {
  entry: QueueEntry;
  /** Odd rows are tinted (Figma 2117:10924 alternates #f0f2f6 and white). */
  tinted: boolean;
  expanded: boolean;
  onToggle: () => void;
}

/**
 * One household in the public Queue list (Figma 2207:17040). Click to show the schedule, site and
 * queue number under a divider; click again to fold it back.
 */
export function PublicQueueRow({ entry, tinted, expanded, onToggle }: PublicQueueRowProps) {
  const reference = rowReference(entry);
  const detailsId = `queue-row-${entry.reference}`;
  return (
    <li className={`rounded-search shadow-[0_4px_4px_rgba(0,0,0,0.25)] ${tinted ? 'bg-pq-row-alt' : 'bg-white'}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex min-h-18 w-full cursor-pointer items-center justify-between gap-4 px-4 text-left"
      >
        <span className="font-body text-card-title font-normal text-black tabular-nums">{reference}</span>
        <PublicPriorityPill priority={entry.priority} />
      </button>
      {expanded && (
        <div id={detailsId} className="mx-4 flex justify-between gap-6 border-t border-page-rule pt-5 pb-6">
          <dl className="flex flex-col gap-4 text-body">
            <div className="grid grid-cols-[1.75rem_1fr] items-start gap-x-2">
              <img src={scheduleIcon} alt="" width={22} height={14} className="mt-1" />
              <dt className="text-pq-muted">Schedule</dt>
              <dd className="col-start-2 text-black">
                {entry.scheduleDate}
                {entry.scheduleTime && `, ${entry.scheduleTime}`}
              </dd>
            </div>
            <div className="grid grid-cols-[1.75rem_1fr] items-start gap-x-2">
              <img src={siteIcon} alt="" width={22} height={22} />
              <dt className="text-pq-muted">Site</dt>
              <dd className="col-start-2 text-black">{entry.site}</dd>
            </div>
          </dl>
          <div className="flex shrink-0 flex-col items-center gap-2 self-center">
            <span className="text-label font-bold text-pq-muted">Queue No.</span>
            <span className="flex h-9 min-w-24 items-center justify-center rounded-pill border border-pq-muted bg-white px-4 text-body text-black tabular-nums">
              {entry.queueNumber}
            </span>
          </div>
        </div>
      )}
    </li>
  );
}

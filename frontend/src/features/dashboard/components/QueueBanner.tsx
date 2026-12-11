import { Link } from 'react-router';
import chevronIcon from '../../../assets/queue/chevron-right.svg';
import { ROUTES } from '../../../routes';
import { priorityPillClass } from '../../queue/priorityStyle';
import type { QueueStatus } from '../../../types/dashboard';

interface QueueBannerProps {
  /** #1 and #2 of the live queue (useQueueStatus), or null when nobody is waiting. */
  status: QueueStatus | null;
  /** True until the queue has loaded once. */
  loading?: boolean;
  /** Where the arrow leads. Defaults to the public Queue; null renders an unconnected button. */
  queueTo?: string | null;
}

const ARROW_CLASS = 'flex h-full w-queue-link shrink-0 items-center justify-center bg-navy hover:brightness-125';

/** "Now Serving" relief-goods queue banner (Figma 413:568). Takes the weather card's slot after a typhoon. */
export function QueueBanner({ status, loading = false, queueTo = ROUTES.queue }: QueueBannerProps) {
  const handleUnconnected = () => {
    // TODO(unconnected): no admin Queue screen yet.
  };

  return (
    <section
      aria-label="Relief goods queue"
      aria-live="polite"
      aria-busy={loading}
      className="flex h-weather items-center overflow-hidden rounded-card bg-white font-display shadow-card"
    >
      <p className="ml-15 w-50.5 shrink-0 text-right text-5xl leading-13.75 font-bold text-black uppercase">
        Now serving
      </p>

      <div className="ml-12.25 flex w-105 shrink-0 flex-col">
        {status ? (
          <>
            <p className="flex items-center gap-5">
              <span className="text-display leading-none text-navy">{status.line}</span>
              <span
                className={`flex h-8.75 w-40 items-center justify-center rounded-card text-kpi-value leading-none ${priorityPillClass(status.priority)}`}
              >
                {status.priority}
              </span>
            </p>
            <p className="mt-2 truncate text-ticket leading-tight text-black" title={status.nowServing}>
              {status.nowServing}
            </p>
          </>
        ) : (
          <>
            <p className="text-display leading-none text-navy">{loading ? 'Loading…' : 'No one in line yet'}</p>
            <p className="mt-2 text-ticket leading-tight text-black/30">—</p>
          </>
        )}
      </div>

      <span aria-hidden className="h-34.75 w-1.75 shrink-0 rounded-card bg-navy" />

      <div className="ml-8 flex min-w-0 flex-1 flex-col pr-6 text-kpi-value leading-tight text-queue-muted">
        <span>Up next</span>
        <span className="truncate" title={status?.upNext}>
          {status ? status.upNext : '—'}
        </span>
      </div>

      {queueTo === null ? (
        <button type="button" onClick={handleUnconnected} aria-label="Open relief goods queue" className={`${ARROW_CLASS} cursor-pointer`}>
          <img src={chevronIcon} alt="" className="h-13 w-8" />
        </button>
      ) : (
        <Link to={queueTo} aria-label="Open relief goods queue" className={ARROW_CLASS}>
          <img src={chevronIcon} alt="" className="h-13 w-8" />
        </Link>
      )}
    </section>
  );
}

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

/**
 * "Now Serving" relief-goods queue banner (Figma 413:568). Takes the weather card's slot after a typhoon.
 * Two equal columns on the standard type scale: Now serving (line, priority and household) and Up next,
 * each with a small uppercase label, so long names fit instead of being cut off.
 */
export function QueueBanner({ status, loading = false, queueTo = ROUTES.queue }: QueueBannerProps) {
  const handleUnconnected = () => {
    // TODO(unconnected): no admin Queue screen yet.
  };

  return (
    <section
      aria-label="Relief goods queue"
      aria-live="polite"
      aria-busy={loading}
      className="flex h-weather items-stretch overflow-hidden rounded-card bg-white shadow-card"
    >
      <div className="flex min-w-0 flex-1 items-center gap-12 px-12">
        <div className="flex min-w-0 max-w-[55%] shrink-0 flex-col gap-1.5">
          <p className="flex items-center gap-2.5 font-heading text-body font-bold tracking-[0.05em] text-navy uppercase">
            <span aria-hidden className="size-3 rounded-full bg-success" />
            Now serving
          </p>
          {status ? (
            <>
              <p className="flex items-center gap-3">
                <span className="font-heading text-display text-navy tabular-nums">{status.line}</span>
                <span className={`rounded-full px-3.5 py-1 font-heading text-body font-bold ${priorityPillClass(status.priority)}`}>
                  {status.priority}
                </span>
              </p>
              <p className="truncate font-heading text-[40px] leading-12 font-bold tracking-[-0.02em] text-black" title={status.nowServing}>
                {status.nowServing}
              </p>
            </>
          ) : (
            <p className="font-heading text-[40px] leading-12 font-bold text-navy">{loading ? 'Loading…' : 'No one in line yet'}</p>
          )}
        </div>

        <span aria-hidden className="h-32 w-1.5 shrink-0 rounded-full bg-navy/80" />

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="font-heading text-body font-bold tracking-[0.05em] text-queue-muted uppercase">Up next</p>
          <p className="truncate font-heading text-kpi-value text-queue-muted" title={status?.upNext}>
            {status ? status.upNext : '—'}
          </p>
        </div>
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

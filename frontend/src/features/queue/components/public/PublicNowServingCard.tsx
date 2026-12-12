import type { QueueEntry } from '../../../../data/queue';
import { PublicPriorityPill } from './PublicPriorityPill';
import { rowReference } from './rowReference';

interface PublicNowServingCardProps {
  serving: QueueEntry | undefined;
  next: QueueEntry | undefined;
  loading: boolean;
}

const queueChip = (entry: QueueEntry) => (entry.queueNumber === '—' ? '—' : `Q${entry.queueNumber.padStart(2, '0')}`);

/** "NOW SERVING" card of the public Queue (Figma 2117:10924): first in line, then Up Next under a rule. */
export function PublicNowServingCard({ serving, next, loading }: PublicNowServingCardProps) {
  return (
    <section
      aria-label="Now serving"
      className="flex h-pq-serving-h flex-col rounded-pill border border-aq-table-border bg-white px-8 pt-6 pb-8"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="flex items-center gap-2 font-heading text-body font-semibold text-pq-label">
          <span aria-hidden className="size-2 rounded-full bg-success" />
          NOW SERVING
        </p>
        {serving && (
          <span className="rounded-xl bg-navy px-3 py-1.5 text-label font-bold text-white tabular-nums">{queueChip(serving)}</span>
        )}
      </div>
      {serving ? (
        <>
          <p className="mt-2 font-body text-display font-normal text-black tabular-nums">{rowReference(serving)}</p>
          <div className="mt-3">
            <PublicPriorityPill priority={serving.priority} />
          </div>
        </>
      ) : (
        <p className="mt-4 text-body text-pq-muted">{loading ? 'Loading…' : 'No one is waiting right now.'}</p>
      )}
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-page-rule pt-8">
        <div className="flex flex-col">
          <span className="font-heading text-card-title font-semibold text-pq-label">UP NEXT</span>
          <span className="text-body text-pq-label tabular-nums">{next ? rowReference(next) : '—'}</span>
        </div>
        {next && <PublicPriorityPill priority={next.priority} size="sm" />}
      </div>
    </section>
  );
}

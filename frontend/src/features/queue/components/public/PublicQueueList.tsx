import { useState } from 'react';
import type { QueueEntry } from '../../../../data/queue';
import type { QueueLoadState } from '../../useQueue';
import { PublicQueueRow } from './PublicQueueRow';

interface PublicQueueListProps {
  entries: readonly QueueEntry[];
  state: QueueLoadState;
  onRetry: () => void;
  /** Text typed in the header search; empty shows everyone. */
  query: string;
}

/**
 * "Reference No. / Prioritization" list of the public Queue (Figma 2117:10924). Scrolls inside the card;
 * one row is open at a time.
 */
export function PublicQueueList({ entries, state, onRetry, query }: PublicQueueListProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? entries.filter((entry) => (entry.referenceNo ?? entry.name ?? '').toLowerCase().includes(needle))
    : entries;

  return (
    <section aria-label="Distribution queue" className="relative min-h-96 min-w-0 flex-1 rounded-pill border border-aq-table-border bg-white">
      <div className="absolute inset-0 flex flex-col px-5 pt-7">
        <div className="mx-0 flex items-center justify-between border-b border-page-rule px-3.5 pb-4 font-heading text-card-title font-semibold text-pq-heading">
          <span>Reference No.</span>
          <span className="w-39 text-center">Prioritization</span>
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-5 pb-6">
          {state === 'loading' && entries.length === 0 && <p className="px-3.5 text-body text-pq-muted">Loading the queue…</p>}
          {state === 'error' && (
            <p className="px-3.5 text-body text-black">
              Couldn't load the queue.{' '}
              <button type="button" onClick={onRetry} className="cursor-pointer font-semibold text-primary hover:underline">
                Try again
              </button>
            </p>
          )}
          {state === 'ready' && shown.length === 0 && (
            <p className="px-3.5 text-body text-pq-muted">
              {needle ? `No household in the queue matches “${query.trim()}”.` : 'No households are waiting right now.'}
            </p>
          )}
          {shown.length > 0 && (
            <ul className="flex flex-col gap-4">
              {shown.map((entry, index) => (
                <PublicQueueRow
                  key={entry.reference}
                  entry={entry}
                  tinted={index % 2 === 0}
                  expanded={openKey === entry.reference}
                  onToggle={() => setOpenKey((key) => (key === entry.reference ? null : entry.reference))}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

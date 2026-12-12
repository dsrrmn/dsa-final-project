import type { ReactNode } from 'react';
import type { QueueEntry } from '../../../../data/queue';
import type { QueueLoadState } from '../../../../features/queue/useQueue';
import { MobileQueueRow } from './MobileQueueRow';

interface MobileQueueListProps {
  /** Households in serving order (from useQueue). */
  entries: readonly QueueEntry[];
  state: QueueLoadState;
  onRetry: () => void;
}

/** "Name / Prioritization" card with its own scrolling list (Figma 1114:10138). Live data, same as desktop. */
export function MobileQueueList({ entries, state, onRetry }: MobileQueueListProps) {
  return (
    <section
      aria-label="Relief goods queue"
      aria-busy={state === 'loading'}
      className="flex h-mobile-queue-list flex-col overflow-hidden rounded-mobile-queue bg-white font-display shadow-mobile-queue"
    >
      <div className="mx-5 flex h-22 shrink-0 items-end justify-between border-b-2 border-black/60 pr-0.5 pb-6 pl-2.25 text-xl leading-[normal] font-bold text-black">
        <span>Name</span>
        <span>Prioritization</span>
      </div>

      {state === 'loading' && entries.length === 0 && <Message>Loading the queue…</Message>}
      {state === 'error' && (
        <Message>
          Couldn&apos;t load the queue.{' '}
          <button type="button" onClick={onRetry} className="cursor-pointer font-bold text-primary underline">
            Try again
          </button>
        </Message>
      )}
      {state === 'ready' && entries.length === 0 && <Message>No one is in the queue yet.</Message>}

      {entries.length > 0 && (
        <ul className="flex min-h-0 flex-1 flex-col gap-2.25 overflow-y-auto px-4.25 pt-3 pb-5">
          {entries.map((entry, index) => (
            // The public list only has households still waiting, so none are claimed.
            <MobileQueueRow key={`${entry.reference}-${index}`} entry={entry} tinted={index % 2 === 0} claimed={false} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <p className="flex flex-1 items-center justify-center px-8 text-center text-mobile-body text-request-muted">{children}</p>;
}

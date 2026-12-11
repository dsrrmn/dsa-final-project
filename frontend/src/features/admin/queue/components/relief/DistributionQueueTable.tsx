import { useMemo, useState } from 'react';
import searchIcon from '../../../../../assets/admin/queue/relief/search.png';
import { type ClaimStatus, type HouseholdRequest } from '../../../../../data/admin/queue';
import type { BatchSummaryDto } from '../../../../../services/adminQueue';
import { BatchFilter } from './BatchFilter';
import { ClaimStatusBadge, PriorityBadge } from './ReliefBadges';

type Tab = 'all' | ClaimStatus;

interface DistributionQueueTableProps {
  requests: readonly HouseholdRequest[];
  batches: readonly BatchSummaryDto[];
  viewBatch: number | null;
  onViewBatch: (batch: number | null) => void;
  onOpenDetails: (id: number) => void;
  /** Shown instead of rows while loading or after an error. */
  emptyMessage?: string;
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unclaimed', label: 'Unclaimed' },
  { id: 'claimed', label: 'Claimed' },
];

/** "Batch 1 • December 10, 2026 • 9:00 AM" under the reference number. */
const metaParts = (r: HouseholdRequest) =>
  [r.batchNumber != null ? `Batch ${r.batchNumber}` : null, r.distributionDate, r.distributionSlot || null].filter(Boolean) as string[];

/**
 * Distribution Queue (Figma 1771:9323, rows 2362:5300): All / Unclaimed / Claimed tabs with counts,
 * search by reference number, the batch filter, and one row per household with View Details.
 */
export function DistributionQueueTable({ requests, batches, viewBatch, onViewBatch, onOpenDetails, emptyMessage }: DistributionQueueTableProps) {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(
    () => ({
      all: requests.length,
      unclaimed: requests.filter((r) => r.status === 'unclaimed').length,
      claimed: requests.filter((r) => r.status === 'claimed').length,
    }),
    [requests],
  );
  const q = query.trim().toLowerCase();
  const rows = requests.filter((r) => (tab === 'all' || r.status === tab) && (!q || r.referenceNo.toLowerCase().includes(q)));

  return (
    <section aria-labelledby="rq-queue-title" className="rounded-panel bg-white pt-4 pb-3">
      <div className="flex items-start justify-between gap-4 px-6">
        <div>
          <h2 id="rq-queue-title" className="font-heading text-card-title font-bold text-ink">
            Distribution Queue
          </h2>
          <div role="tablist" aria-label="Claim status" className="mt-2.5 flex gap-1.75 rounded-xl bg-surface p-1.5">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`h-6.5 cursor-pointer rounded-[7px] px-3 font-body text-caption font-bold transition-colors ${
                  tab === id ? 'bg-white text-black' : 'text-rq-tab-ink hover:bg-white/60 hover:text-black'
                }`}
              >
                {label} ({counts[id]})
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-6.25">
          <label className="flex h-11.25 w-81.5 items-center gap-4 rounded-[13px] border border-rq-view-border bg-card px-8.5 focus-within:border-primary">
            <img src={searchIcon} alt="" width={18.5} height={18.5} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for Reference No."
              aria-label="Search for Reference No."
              className="min-w-0 grow bg-transparent font-heading text-input text-ink outline-none placeholder:text-placeholder"
            />
          </label>
          <BatchFilter batches={batches} selected={viewBatch} onSelect={onViewBatch} />
        </div>
      </div>

      <div role="table" aria-labelledby="rq-queue-title" className="mt-4">
        <div role="row" className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.8fr)_10rem_9.5rem_10rem] items-center border-b-2 border-rq-view-hover px-6 pb-2 text-center">
          {['Household', 'Relief Goods Received', 'Priority', 'Status', 'Actions'].map((heading, index) => (
            <span key={heading} role="columnheader" className={`type-section-header text-rq-header-ink ${index < 2 ? 'pl-3.5 text-left' : ''}`}>
              {heading}
            </span>
          ))}
        </div>
        <div className="max-h-122 overflow-y-auto px-6">
          {rows.length === 0 ? (
            <p className="py-10 text-center text-body text-rq-label">{emptyMessage ?? (q ? `No reference number matches "${query.trim()}".` : 'No households here yet.')}</p>
          ) : (
            rows.map((r) => (
              <div key={r.id} role="row" className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.8fr)_10rem_9.5rem_10rem] items-center py-3.5">
                <div role="cell" className="flex min-w-0 items-center gap-5">
                  <span className="w-11 shrink-0 rounded-[10px] bg-surface py-1.5 text-center font-heading text-body font-semibold text-black">{r.queueNo}</span>
                  <div className="min-w-0">
                    <p className="truncate font-body text-body font-bold text-black tabular-nums">{r.referenceNo}</p>
                    <p className="truncate font-heading text-caption text-hint-ink">
                      {metaParts(r).map((part, i) => (
                        <span key={part}>
                          {i > 0 && <span aria-hidden className="mx-1">•</span>}
                          {part}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
                <div role="cell" className="min-w-0 pl-3.5">
                  <p className="truncate font-body text-body font-bold text-black">{r.packageName ?? 'No bundle chosen yet'}</p>
                  <p className="truncate font-heading text-caption text-hint-ink">{r.packageContents}</p>
                </div>
                <div role="cell" className="flex justify-center">
                  <PriorityBadge priority={r.priority} />
                </div>
                <div role="cell" className="flex justify-center">
                  <ClaimStatusBadge status={r.status} />
                </div>
                <div role="cell" className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onOpenDetails(r.id)}
                    aria-label={`View details of ${r.referenceNo}`}
                    className="h-9.25 w-31.5 cursor-pointer rounded-pill border border-rq-view-border bg-rq-view font-body text-body font-bold text-rq-view-ink transition-colors hover:border-primary hover:bg-rq-view-hover"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

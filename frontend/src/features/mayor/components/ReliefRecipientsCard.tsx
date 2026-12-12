import { useState } from 'react';
import { batchText, bundleLabel, matchesRecipientFilter, useReliefRecipients, type RecipientFilter } from '../useReliefRecipients';
import { SectionCard, SectionHeader } from './ui';

/** One grid for the headings and the rows, so every heading sits over its column. */
const COLS = 'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.8fr)_minmax(0,0.7fr)_minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-cell-x';

const PAGE_SIZE = 8;

/**
 * Relief bundle recipients from the relief distribution queue: each household's name and reference,
 * its bundle, batch, distribution date and whether it has claimed. Read-only for the Mayor.
 */
export function ReliefRecipientsCard() {
  const { rows, loading, error } = useReliefRecipients();
  const [filter, setFilter] = useState<RecipientFilter>('all');
  const [page, setPage] = useState(0);

  const claimed = rows.filter((row) => row.status === 'claimed').length;
  const tabs: readonly { key: RecipientFilter; label: string }[] = [
    { key: 'all', label: `All (${rows.length})` },
    { key: 'claimed', label: `Claimed (${claimed})` },
    { key: 'unclaimed', label: `Not claimed (${rows.length - claimed})` },
  ];
  const filtered = rows.filter((row) => matchesRecipientFilter(row, filter));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const first = filtered.length === 0 ? 0 : current * PAGE_SIZE + 1;
  const last = current * PAGE_SIZE + visible.length;

  const empty = loading
    ? 'Loading the relief distribution list…'
    : error
      ? `Relief distribution list unavailable (${error}).`
      : rows.length === 0
        ? 'No households have been registered for relief bundles yet.'
        : 'No households in this list.';

  return (
    <SectionCard label="Relief bundle recipients">
      <SectionHeader
        title="Relief bundle recipients"
        subtitle="Households on the relief distribution list, their bundle and claim status"
        action={
          <div role="group" aria-label="Filter recipients" className="flex gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={filter === tab.key}
                onClick={() => {
                  setFilter(tab.key);
                  setPage(0);
                }}
                className={`cursor-pointer rounded-tab px-3 py-1 font-heading text-caption font-semibold whitespace-nowrap transition-colors ${
                  filter === tab.key ? 'bg-primary text-white' : 'bg-mayor-tile text-navy hover:bg-mayor-close'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />
      <div role="table" aria-label="Relief bundle recipients" className="overflow-hidden rounded-card border border-surface">
        <div role="row" className={`${COLS} bg-mayor-tile px-4 py-2 font-heading text-caption font-semibold text-mayor-title`}>
          <span role="columnheader">RECIPIENT</span>
          <span role="columnheader">BUNDLE</span>
          <span role="columnheader">BATCH</span>
          <span role="columnheader">DISTRIBUTION DATE</span>
          <span role="columnheader">STATUS</span>
        </div>
        {visible.length === 0 ? (
          <p role="status" className="border-t border-surface px-4 py-3 type-body text-muted">
            {empty}
          </p>
        ) : (
          visible.map((row) => (
            <div key={row.id} role="row" className={`${COLS} border-t border-surface px-4 py-2.5 font-heading`}>
              <span role="cell" className="flex min-w-0 flex-col">
                <span className="truncate text-subtitle font-semibold text-navy">{row.representative}</span>
                <span className="text-caption font-medium text-muted tabular-nums">{row.referenceNo}</span>
              </span>
              <span role="cell" className="flex min-w-0 flex-col">
                <span className="truncate text-subtitle font-semibold text-navy">{bundleLabel(row)}</span>
                {row.packageContents && (
                  <span className="truncate text-caption font-medium text-muted" title={row.packageContents}>
                    {row.packageContents}
                  </span>
                )}
              </span>
              <span role="cell" className="text-caption font-medium text-muted tabular-nums">
                {batchText(row)}
              </span>
              <span role="cell" className="flex flex-col text-caption font-medium text-muted tabular-nums">
                <span>{row.distributionDate}</span>
                {row.distributionSlot && <span>{row.distributionSlot}</span>}
              </span>
              <span role="cell" className="flex">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap ${
                    row.status === 'claimed' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                  }`}
                >
                  {row.status === 'claimed' ? 'Claimed' : 'Not claimed'}
                </span>
              </span>
            </div>
          ))
        )}
      </div>
      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-3">
          <span className="font-heading text-caption font-medium text-muted tabular-nums" aria-live="polite">
            {first}–{last} of {filtered.length} · Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage(current - 1)}
            disabled={current === 0}
            className="cursor-pointer rounded-tab bg-mayor-tile px-3.5 py-1.5 font-heading text-caption font-semibold text-navy transition-colors hover:bg-mayor-close disabled:cursor-not-allowed disabled:opacity-40"
          >
            ‹ Back
          </button>
          <button
            type="button"
            onClick={() => setPage(current + 1)}
            disabled={current >= pages - 1}
            className="cursor-pointer rounded-tab bg-primary px-3.5 py-1.5 font-heading text-caption font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next ›
          </button>
        </div>
      )}
    </SectionCard>
  );
}

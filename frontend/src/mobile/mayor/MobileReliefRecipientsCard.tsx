import { useState } from 'react';
import {
  batchText,
  bundleLabel,
  matchesRecipientFilter,
  useReliefRecipients,
  type RecipientFilter,
} from '../../features/mayor/useReliefRecipients';
import { MobileFilterChips } from '../admin/shared';

const PAGE_SIZE = 5;

/** Relief bundle recipients on mobile: the desktop table as one card per household, with the same tabs and paging. */
export function MobileReliefRecipientsCard() {
  const { rows, loading, error } = useReliefRecipients();
  const [filter, setFilter] = useState<RecipientFilter>('all');
  const [page, setPage] = useState(0);

  const claimed = rows.filter((row) => row.status === 'claimed').length;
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
    <section aria-labelledby="mayor-recipients-title" className="flex flex-col gap-3 rounded-[14px] border border-mobile-tab-border bg-white p-4">
      <header className="flex flex-col gap-0.5">
        <h2 id="mayor-recipients-title" className="text-mayor-title uppercase m-type-section-header">
          Relief bundle recipients
        </h2>
        <p className="text-mayor-subtitle m-type-subtitle">Households on the relief distribution list</p>
      </header>
      <MobileFilterChips
        label="Filter recipients"
        value={filter}
        onChange={(next) => {
          setFilter(next);
          setPage(0);
        }}
        options={[
          { value: 'all', label: 'All', count: rows.length },
          { value: 'claimed', label: 'Claimed', count: claimed },
          { value: 'unclaimed', label: 'Not claimed', count: rows.length - claimed },
        ]}
      />
      {visible.length === 0 ? (
        <p role="status" className="py-2 text-muted m-type-body">
          {empty}
        </p>
      ) : (
        <ul aria-label="Relief bundle recipients" className="flex flex-col divide-y divide-surface overflow-hidden rounded-card border border-surface">
          {visible.map((row) => (
            <li key={row.id} className="flex items-start gap-2 bg-white px-3 py-2.5">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-navy m-type-row-title font-semibold">{row.representative}</span>
                <span className="text-muted m-type-caption tabular-nums">
                  {row.referenceNo} · {batchText(row)}
                </span>
                <span className="truncate text-navy m-type-caption font-semibold">{bundleLabel(row)}</span>
                <span className="text-muted m-type-caption tabular-nums">
                  {row.distributionDate}
                  {row.distributionSlot ? ` · ${row.distributionSlot}` : ''}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 m-type-pill whitespace-nowrap ${
                  row.status === 'claimed' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                }`}
              >
                {row.status === 'claimed' ? 'Claimed' : 'Not claimed'}
              </span>
            </li>
          ))}
        </ul>
      )}
      {filtered.length > PAGE_SIZE && (
        <>
          <p className="text-center font-medium text-muted m-type-caption tabular-nums" aria-live="polite">
            {first}–{last} of {filtered.length} · Page {current + 1} of {pages}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPage(current - 1)}
              disabled={current === 0}
              className="m-btn cursor-pointer bg-mayor-tile text-navy disabled:cursor-not-allowed disabled:opacity-40"
            >
              ‹ Back
            </button>
            <button
              type="button"
              onClick={() => setPage(current + 1)}
              disabled={current >= pages - 1}
              className="m-btn cursor-pointer bg-primary text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next ›
            </button>
          </div>
        </>
      )}
    </section>
  );
}

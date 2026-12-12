import { useMemo, useState } from 'react';
import ribbonIcon from '../../../assets/admin/queue/relief/ribbon.svg';
import { PageHeader } from '../../../components/PageHeader';
import { batchLabel, queueLabel, releasedLabel, toQueuePriority } from '../../../services/adminQueue';
import { DistributionQueueTable } from './components/relief/DistributionQueueTable';
import { EditStockScheduleModal } from './components/relief/EditStockScheduleModal';
import { HouseholdDistributionDetails } from './components/relief/HouseholdDistributionDetails';
import { ManageSponsorsModal } from './components/relief/ManageSponsorsModal';
import { NowServingCard, type ServingSlot } from './components/relief/NowServingCard';
import { ReliefBannerButton } from './components/relief/ReliefBannerButton';
import { StockScheduleCard } from './components/relief/StockScheduleCard';
import { useAdminQueue } from './useAdminQueue';

type Popup = 'sponsors' | 'stock' | null;

/**
 * Admin Relief Goods Distribution (Figma 2221:16988): Manage Sponsors and the relief goods banner in
 * the header, Now Serving and Stock & Schedule, then the Distribution Queue table.
 * Everything comes from /api/admin/relief-queue and refreshes every 15 s. Mark as Claimed is saved,
 * so the public Now Serving card moves on too. Skip only reorders this screen (the server has no skip yet).
 */
export function AdminQueuePage() {
  const { overview, batches, requests, state, reload, markClaimed, claimError, viewBatch, setViewBatch } = useAdminQueue();
  const [popup, setPopup] = useState<Popup>(null);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const [claimingId, setClaimingId] = useState<number | null>(null);
  /** Households moved behind the next one with Skip, in the order they were skipped. */
  const [skipped, setSkipped] = useState<readonly number[]>([]);

  // Serving order: the live list's unclaimed rows (already in queue order), skipped households last.
  const line = useMemo(() => {
    if (viewBatch != null) return null;
    const waiting = requests.filter((r) => r.status === 'unclaimed' && r.queueNo !== '—');
    const kept = waiting.filter((r) => !skipped.includes(r.id));
    const moved = skipped.map((id) => waiting.find((r) => r.id === id)).filter((r) => r != null);
    return [...kept, ...moved];
  }, [requests, skipped, viewBatch]);

  const toSlot = (r: (typeof requests)[number]): ServingSlot => ({ id: r.id, referenceNo: r.referenceNo, queueNo: r.queueNo, priority: r.priority });
  const fromOverview = (s: NonNullable<typeof overview>['serving']): ServingSlot | null =>
    s ? { id: requests.find((r) => r.referenceNo === s.referenceNumber)?.id ?? null, referenceNo: s.referenceNumber, queueNo: queueLabel(s.queueNumber), priority: toQueuePriority(s.priorityLevel) } : null;
  const serving = line ? (line[0] ? toSlot(line[0]) : null) : fromOverview(overview?.serving ?? null);
  const next = line ? (line[1] ? toSlot(line[1]) : null) : fromOverview(overview?.next ?? null);

  const claim = async (id: number) => {
    setClaimingId(id);
    await markClaimed(id);
    setSkipped((list) => list.filter((x) => x !== id));
    setClaimingId(null);
  };

  const details = requests.find((r) => r.id === detailsId);
  const viewed = viewBatch != null ? batches.find((b) => b.batchNumber === viewBatch) : undefined;
  const viewedReleased = viewed ? releasedLabel(viewed.openedAt) : null;
  const claimedCount = overview?.counts.claimed ?? 0;

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <PageHeader
        title="RELIEF GOODS DISTRIBUTION"
        subtitle="Monitor and manage relief distribution for households in Barangay 1, Bacacay."
        aside={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPopup('sponsors')}
              className="flex h-control cursor-pointer items-center gap-2 rounded-full border border-rq-outline bg-surface px-5 text-body font-semibold text-black transition-colors hover:bg-rq-outline-hover"
            >
              <img src={ribbonIcon} alt="" width={19} height={19} />
              Manage Sponsors
            </button>
            <ReliefBannerButton onChanged={reload} />
          </div>
        }
      />

      <div className="flex flex-col gap-section page-canvas">
        {(state === 'error' || claimError) && (
          <p role="alert" className="rounded-md border border-aq-high-border bg-aq-high/40 px-4 py-2 text-body text-black">
            {claimError ?? "Couldn't reach the server, so the numbers below may be out of date."}{' '}
            <button type="button" onClick={reload} className="cursor-pointer font-bold text-primary hover:underline">
              Try again
            </button>
          </p>
        )}

        <div className="flex gap-card-gap">
          <NowServingCard
            serving={serving}
            next={next}
            loading={state === 'loading'}
            busy={serving?.id != null && claimingId === serving.id}
            onClaimAndNext={() => serving?.id != null && void claim(serving.id)}
            onSkip={() => serving?.id != null && setSkipped((list) => [...list.filter((x) => x !== serving.id), serving.id as number])}
          />
          <StockScheduleCard distribution={overview?.distribution ?? null} used={claimedCount} onEdit={() => setPopup('stock')} />
        </div>

        {viewBatch != null && (
          <p className="flex items-center justify-between rounded-md border border-rq-low-border bg-rq-low px-4 py-2.5 text-body text-black">
            <span>
              Viewing history: <b>{batchLabel(viewBatch)}</b>
              {viewedReleased ? `, released ${viewedReleased}` : ''}
              {viewed ? ` · ${viewed.active ? 'open now' : viewed.openedAt ? 'closed' : 'not released yet'}` : ''}. Claimed records that were
              cleared are shown here too.
            </span>
            <button type="button" onClick={() => setViewBatch(null)} className="cursor-pointer font-bold text-primary hover:underline">
              Back to current queue
            </button>
          </p>
        )}

        <DistributionQueueTable
          requests={requests}
          batches={batches}
          viewBatch={viewBatch}
          onViewBatch={setViewBatch}
          onOpenDetails={setDetailsId}
          emptyMessage={state === 'loading' ? 'Loading households…' : state === 'error' && requests.length === 0 ? "Couldn't load households." : undefined}
        />
      </div>

      {popup === 'sponsors' && <ManageSponsorsModal onClose={() => setPopup(null)} />}
      {popup === 'stock' && overview?.distribution && (
        <EditStockScheduleModal distribution={overview.distribution} claimed={claimedCount} onSaved={reload} onClose={() => setPopup(null)} />
      )}
      {details && (
        <HouseholdDistributionDetails
          request={details}
          busy={claimingId === details.id}
          onMarkClaimed={() => void claim(details.id)}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}

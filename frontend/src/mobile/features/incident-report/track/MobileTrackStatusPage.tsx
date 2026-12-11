import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import arrowDownIcon from '../../../../assets/records/arrow-down.svg';
import { listIncidents, subscribeToIncidentChanges } from '../../../../services/api';
import type { IncidentResponseDto } from '../../../../features/incident-report/types';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../../../types/dashboard';
import { MobileTicketCard } from './MobileTicketCard';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active Reports' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
] as const;

function formatCategoryLabel(category: string): string {
  const lower = category.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatReportedTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function mapDtoToTicket(dto: IncidentResponseDto): IncidentTicket {
  return {
    id: dto.referenceNumber,
    priority: (dto.priority?.toLowerCase() || 'medium') as TicketPriority,
    category: dto.subCategory
      ? `${formatCategoryLabel(dto.category || 'OTHER')} • ${dto.subCategory}`
      : formatCategoryLabel(dto.category || 'OTHER'),
    location:
      [dto.purok, dto.streetLandmark].filter(Boolean).join(', ') ||
      dto.locationText ||
      `GPS (${dto.latitude.toFixed(4)}, ${dto.longitude.toFixed(4)})`,
    status: (dto.status?.toLowerCase() || 'pending') as TicketStatus,
    summary: dto.description,
    responseUnit: dto.assignedResponseUnit || 'Pending Assignment',
    authoritiesNotified:
      dto.authoritiesNotifiedDetail || (dto.authoritiesNotified ? 'Yes (Police / 911 / BFP)' : 'No (Handled by Barangay Desk)'),
    dispatchUpdate: dto.dispatchUpdate || dto.slaTarget || 'Awaiting dispatch',
    reportedAt: formatReportedTime(dto.reportedAt),
    reportedBy: dto.reporterName || 'Confidential Reporter',
    responder: dto.assignedOfficerName || undefined,
    weatherSummary: dto.weatherSummary || undefined,
    queueingNumber: dto.queueingNumber,
    slaTarget: dto.slaTarget,
    timeline: dto.timeline,
    evidenceFiles: dto.evidenceFiles,
  };
}

/** Incident Report - Track Status on mobile. Live-synced with /api/incidents and Home category links. */
export function MobileTrackStatusPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFilter = searchParams.get('category')?.toUpperCase() || undefined;
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [tickets, setTickets] = useState<IncidentTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setError(null);
    try {
      const scope =
        statusFilter === 'ALL' || statusFilter === 'ACTIVE' || statusFilter === 'RESOLVED'
          ? statusFilter
          : undefined;
      const status = scope ? undefined : statusFilter;
      const data = await listIncidents({
        scope,
        status,
        category: categoryFilter,
        view: 'public',
      });
      setTickets(data.map(mapDtoToTicket));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load incident tickets.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTickets();
    }, 0);
    const unsubscribe = subscribeToIncidentChanges(() => {
      void loadTickets();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [loadTickets]);

  return (
    <section aria-label="Active and recent incident tickets" className="-mx-1 flex flex-col pt-6">
      <p className="pr-12 text-sm text-ticket-ink">Live dispatch updates from Barangay Action Center</p>
      <div className="mt-3.5 flex items-center justify-between gap-2">
        {categoryFilter ? (
          <button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete('category');
              setSearchParams(next, { replace: true });
            }}
            className="cursor-pointer rounded-pill border border-primary/40 bg-white px-3 py-1 text-xs font-bold text-primary"
          >
            {formatCategoryLabel(categoryFilter)} ×
          </button>
        ) : (
          <span />
        )}
        <div className="relative">
          <select
            aria-label="Filter reports by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-mobile-filter-h w-mobile-filter cursor-pointer appearance-none rounded-search bg-card pr-8 pl-2.5 text-sm font-bold text-ink-soft shadow-raised outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <img src={arrowDownIcon} alt="" className="pointer-events-none absolute top-1/2 right-1.5 size-6 -translate-y-1/2" />
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-5">
        {loading && tickets.length === 0 ? (
          <p className="rounded-mobile-report bg-card px-4 py-6 text-center text-sm font-semibold text-placeholder shadow-raised">
            Loading incident tickets...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-mobile-report bg-card px-4 py-6 text-center text-sm font-semibold text-exit shadow-raised">
            {error}
          </p>
        ) : tickets.length === 0 ? (
          <p className="rounded-mobile-report bg-card px-4 py-6 text-center text-sm font-semibold text-placeholder shadow-raised">
            No incident tickets found matching your filter.
          </p>
        ) : (
          tickets.map((ticket) => <MobileTicketCard key={ticket.id} ticket={ticket} />)
        )}
      </div>
    </section>
  );
}

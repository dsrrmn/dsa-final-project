import type { TicketStatus } from '../../../types/dashboard';

/**
 * Status pill (Figma 653:2071, STATUSES symbol). The design's "Hold / Escalated" has no backend status,
 * so a VERIFIED ticket (reviewed, waiting for dispatch) shows it.
 */
const TICKET_STATUS_META: Record<TicketStatus, { pill: string; dot: string; label: string }> = {
  pending: { pill: 'bg-ticket-pending text-ticket-pending-ink', dot: 'bg-ticket-pending-ink', label: 'Pending Review' },
  verified: { pill: 'bg-ticket-hold text-ticket-hold-ink', dot: 'bg-ticket-hold-ink', label: 'Hold / Escalated' },
  dispatched: { pill: 'bg-ticket-dispatched text-ticket-dispatched-ink', dot: 'bg-ticket-dispatched-ink', label: 'Dispatched' },
  in_progress: { pill: 'bg-ticket-ongoing text-ticket-ongoing-ink', dot: 'bg-ticket-ongoing-ink', label: 'On-Going' },
  resolved: { pill: 'bg-ticket-resolved text-ticket-resolved-ink', dot: 'bg-ticket-resolved-ink', label: 'Resolved' },
  closed: { pill: 'bg-ticket-resolved text-ticket-resolved-ink', dot: 'bg-ticket-resolved-ink', label: 'Resolved' },
  duplicate: { pill: 'bg-ticket-rejected text-ticket-rejected-ink', dot: 'bg-ticket-rejected-ink', label: 'Rejected / Invalid' },
  rejected: { pill: 'bg-ticket-rejected text-ticket-rejected-ink', dot: 'bg-ticket-rejected-ink', label: 'Rejected / Invalid' },
};

/** Rounded status pill with a coloured dot. */
export function TicketStatusPill({ status }: { status: TicketStatus }) {
  const tone = TICKET_STATUS_META[status] ?? TICKET_STATUS_META.pending;
  return (
    <span
      className={`flex h-9 min-w-42.5 shrink-0 items-center justify-center gap-2 rounded-pill px-4 text-button font-semibold whitespace-nowrap ${tone.pill}`}
    >
      <span className={`size-3.75 shrink-0 rounded-full ${tone.dot}`} />
      {tone.label}
    </span>
  );
}

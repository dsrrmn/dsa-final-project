export type StatusTone = 'pending' | 'ready' | 'dispatched' | 'success' | 'danger' | 'hold';

/** Fill and ink per tone, from the existing ticket status tokens. */
const TONE: Record<StatusTone, string> = {
  pending: 'bg-ticket-pending text-ticket-pending-ink',
  ready: 'bg-ticket-ongoing text-ticket-ongoing-ink',
  dispatched: 'bg-ticket-dispatched text-ticket-dispatched-ink',
  success: 'bg-ticket-resolved text-ticket-resolved-ink',
  danger: 'bg-ticket-rejected text-ticket-rejected-ink',
  hold: 'bg-ticket-hold text-ticket-hold-ink',
};

interface MobileStatusBadgeProps {
  label: string;
  tone: StatusTone;
}

/** Status pill: caption size at Medium, fully rounded. */
export function MobileStatusBadge({ label, tone }: MobileStatusBadgeProps) {
  return (
    <span className={`inline-flex h-6 shrink-0 items-center rounded-full px-2.5 m-type-pill ${TONE[tone]}`}>{label}</span>
  );
}

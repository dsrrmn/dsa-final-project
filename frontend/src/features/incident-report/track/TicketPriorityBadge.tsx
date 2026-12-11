import type { TicketPriority } from '../../../types/dashboard';

/** Outlined priority badge, e.g. "CRITICAL (P1)" (Figma 653:2071, PRIORITY LEVELS symbol). */
const TONES: Record<TicketPriority, { label: string; tone: string }> = {
  critical: { label: 'CRITICAL (P1)', tone: 'border-priority-critical text-priority-critical' },
  high: { label: 'HIGH (P2)', tone: 'border-warning text-warning' },
  medium: { label: 'MEDIUM (P3)', tone: 'border-ticket-medium text-ticket-medium' },
  low: { label: 'LOW (P4)', tone: 'border-ticket-low text-ticket-low' },
};

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { label, tone } = TONES[priority] ?? TONES.medium;
  return (
    <span
      className={`flex h-9.75 shrink-0 items-center rounded-search border bg-ticket-badge px-4 font-heading text-button font-bold whitespace-nowrap ${tone}`}
    >
      {label}
    </span>
  );
}

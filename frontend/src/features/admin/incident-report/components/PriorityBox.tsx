import type { TicketPriority } from '../../../../types/dashboard';

const TONES: Record<TicketPriority, { label: string; text: string; border: string }> = {
  critical: { label: 'CRITICAL (Priority 1)', text: 'text-priority-critical', border: 'border-priority-critical' },
  high: { label: 'HIGH (Priority 2)', text: 'text-warning', border: 'border-warning' },
  medium: { label: 'MEDIUM (Priority 3)', text: 'text-ticket-medium', border: 'border-ticket-medium' },
  low: { label: 'LOW (Priority 4)', text: 'text-ticket-low', border: 'border-ticket-low' },
};

/** "Auto-assigned priority level" box in View Report section 2 (Figma 2263:14422). */
export function PriorityBox({ priority, sla }: { priority: TicketPriority; sla: string }) {
  const tone = TONES[priority] ?? TONES.medium;
  return (
    <div className={`flex h-37 flex-col items-center justify-center gap-2 rounded-pill border bg-ticket-badge px-4 text-center ${tone.border}`}>
      <span className="text-body font-bold text-ink-soft">AUTO-ASSIGNED PRIORITY LEVEL</span>
      <span className={`font-heading text-display ${tone.text}`}>{tone.label}</span>
      <span className="text-body text-ink-soft">{sla}</span>
    </div>
  );
}

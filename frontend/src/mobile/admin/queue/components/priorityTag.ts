import type { QueuePriority } from '../../../../data/admin/queue';

/** Priority tag colours, shared by the overview slots and the request cards. */
export const PRIORITY_TAG: Record<QueuePriority, { label: string; className: string }> = {
  high: { label: 'High Priority', className: 'bg-aq-high text-aq-high-ink' },
  mid: { label: 'Mid Priority', className: 'bg-aq-mid text-aq-mid-ink' },
  low: { label: 'Low Priority', className: 'bg-aq-low-card text-aq-low-title' },
};

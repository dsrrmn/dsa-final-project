import checkFillIcon from '../../../../../assets/admin/queue/relief/circle-check-fill.svg';
import type { ClaimStatus, QueuePriority } from '../../../../../data/admin/queue';

const PRIORITY: Record<QueuePriority, { label: string; className: string }> = {
  high: { label: 'High Priority', className: 'border-rq-high-border bg-rq-high text-rq-high-ink' },
  mid: { label: 'Mid Priority', className: 'border-rq-mid-border bg-rq-mid text-rq-mid-ink' },
  low: { label: 'Low Priority', className: 'border-rq-low-border bg-rq-low text-rq-low-ink' },
};

interface PriorityBadgeProps {
  priority: QueuePriority;
  /** "md" is the table and Now Serving pill (Figma 2362:5302), "sm" the popup's Priority Level pill. */
  size?: 'md' | 'sm';
}

/** High / Mid / Low Priority pill (Figma 2362:22575). */
export function PriorityBadge({ priority, size = 'md' }: PriorityBadgeProps) {
  const { label, className } = PRIORITY[priority];
  const box = size === 'md' ? 'h-9 w-32 text-button' : 'h-7 w-28 text-label';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full border font-bold whitespace-nowrap ${box} ${className}`}>
      {label}
    </span>
  );
}

/** Claimed (green, with a check) or Unclaimed (amber) pill (Figma 2376:15622). */
export function ClaimStatusBadge({ status, size = 'md' }: { status: ClaimStatus; size?: 'md' | 'sm' }) {
  const claimed = status === 'claimed';
  const box = size === 'md' ? 'h-9 w-30 text-button' : 'h-6.5 w-24 text-subtitle';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border font-bold whitespace-nowrap ${box} ${
        claimed ? 'border-rq-claimed-border bg-rq-claimed text-rq-claimed-ink' : 'border-rq-unclaimed-border bg-rq-unclaimed text-rq-unclaimed-ink'
      }`}
    >
      {claimed && <img src={checkFillIcon} alt="" width={13} height={13} />}
      {claimed ? 'Claimed' : 'Unclaimed'}
    </span>
  );
}

import type { QueueEntry } from '../../../../data/queue';

type Priority = NonNullable<QueueEntry['priority']>;

const PILL: Record<Priority, { label: string; className: string }> = {
  high: { label: 'High Priority', className: 'border-pq-high-border bg-pq-high text-pq-high-ink' },
  mid: { label: 'Mid Priority', className: 'border-pq-mid-border bg-pq-mid text-pq-mid-ink' },
  low: { label: 'Low Priority', className: 'border-pq-low-border bg-pq-low text-pq-low-ink' },
};

interface PublicPriorityPillProps {
  priority: QueueEntry['priority'];
  /** "sm" for the Up Next line on the Now Serving card. */
  size?: 'md' | 'sm';
}

/** Soft priority pill of the public Queue (Figma 2207:17040): red High, amber Mid, blue Low. */
export function PublicPriorityPill({ priority, size = 'md' }: PublicPriorityPillProps) {
  const pill = PILL[priority ?? 'low'];
  const sizeClass = size === 'sm' ? 'h-7 px-4 text-label' : 'h-9 w-39 text-button';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-bold whitespace-nowrap ${sizeClass} ${pill.className}`}
    >
      {pill.label}
    </span>
  );
}

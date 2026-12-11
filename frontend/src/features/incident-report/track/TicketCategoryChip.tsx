const SIZES = {
  /** Ticket card (Track Status, Figma 653:2071): "Rescue • Swiftwater / Flash Flood Rescue". */
  ticket: 'h-9.75 rounded-search px-4 font-heading text-body font-bold text-navy',
  /** Admin View report panel header (Figma 1571:11723). */
  review: 'h-10 min-w-31.75 rounded-search px-4 text-card-title font-semibold text-ticket-ink',
} as const;

/** Outlined chip with the incident category and sub-category. */
export function TicketCategoryChip({ label, size = 'ticket' }: { label: string; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`flex max-w-120 min-w-0 items-center justify-center border border-ticket-control-border bg-card ${SIZES[size]}`}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}

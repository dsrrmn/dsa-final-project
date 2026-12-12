import { SLA_LABEL } from '../../../../data/incidentReport';

/** Dark SLA dispatch pill beside the priority label. */
export function MobileSlaChip({ label = SLA_LABEL }: { label?: string }) {
  return (
    <span className="flex min-h-mobile-sla-h min-w-mobile-sla shrink-0 items-center justify-center gap-1 rounded-pill bg-ink-soft px-2.5 py-0.5 m-type-pill text-white">
      <span className="size-mobile-sla-dot rounded-full bg-success" />
      {label}
    </span>
  );
}

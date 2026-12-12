interface CategoryBoxProps {
  label: string;
  subCategory: string;
}

/** "Incident category & sub-category" box in View Report section 2 (Figma 2263:14422). */
export function CategoryBox({ label, subCategory }: CategoryBoxProps) {
  return (
    <div className="flex h-37 flex-col items-center justify-center gap-2 rounded-pill border border-ticket-control-border bg-ticket-badge px-4 text-center">
      <span className="text-body font-bold text-ink-soft">INCIDENT CATEGORY &amp; SUB-CATEGORY</span>
      <span className="font-heading text-display text-navy">{label}</span>
      {subCategory && <span className="text-body font-bold text-ink-soft">{subCategory}</span>}
    </div>
  );
}

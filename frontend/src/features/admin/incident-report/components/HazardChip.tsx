/** Red hazard tag in the report panel, such as "+ Trapped Individuals" (Figma 1532:11944). */
export function HazardChip({ label }: { label: string }) {
  return (
    <span className="flex h-10.25 w-hazard-tag items-center justify-center rounded-search border border-hazard-line bg-hazard text-label font-semibold text-hazard-ink shadow-raised">
      + {label}
    </span>
  );
}

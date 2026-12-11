interface CategoryPillProps {
  label: string;
}

/** Navy category tag in an item row. */
export function CategoryPill({ label }: CategoryPillProps) {
  return (
    <span className="inline-flex h-9.75 min-w-25 items-center justify-center rounded-info bg-navy px-1.5 text-label font-medium whitespace-nowrap text-white">
      {label}
    </span>
  );
}

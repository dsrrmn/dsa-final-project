interface CategoryOptionProps {
  label: string;
  icon: string;
  selected: boolean;
  onSelect: () => void;
}

/** Incident category button on step 02 (Figma: FIRE / CRIME / ... buttons in 2066:17641). */
export function CategoryOption({ label, icon, selected, onSelect }: CategoryOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-search border font-heading text-card-title transition ${
        selected
          ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/30'
          : 'border-field-border bg-white text-navy hover:border-primary/60'
      }`}
    >
      <img src={icon} alt="" />
      {label}
    </button>
  );
}

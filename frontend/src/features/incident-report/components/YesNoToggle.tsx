const OPTIONS = [
  { value: true, text: 'YES', selected: 'bg-success text-white' },
  { value: false, text: 'NO', selected: 'bg-ink-soft text-white' },
] as const;

interface YesNoToggleProps {
  value: boolean;
  onChange?: (value: boolean) => void;
}

/** YES / NO switch (Figma: 136×45 grey track with a 59×32 dark or green pill). */
export function YesNoToggle({ value, onChange }: YesNoToggleProps) {
  return (
    <div className="flex h-11.25 w-34 shrink-0 gap-1 rounded-search bg-surface p-1.5" role="group" aria-label="Authorities notified">
      {OPTIONS.map((option) => (
        <button
          key={option.text}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange?.(option.value)}
          className={`flex flex-1 cursor-pointer items-center justify-center rounded-card type-button font-bold transition ${
            option.value === value ? option.selected : 'text-black hover:bg-white/70'
          }`}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
}

interface MobileUnderlineTabProps {
  label: string;
  active: boolean;
  /** light = on the navy band (°C / °F), dark = on the light forecast panel. */
  tone: 'light' | 'dark';
  onClick: () => void;
}

const TONE = {
  light: { on: 'font-semibold text-card', off: 'font-semibold text-card/55', rule: 'bg-sky', gap: 'gap-0.75' },
  dark: { on: 'font-semibold text-forecast-ink', off: 'font-medium text-forecast-ink/70', rule: 'bg-accent', gap: 'gap-1.5' },
} as const;

/** Small text tab with a 2px rule under the selected one (Figma unit/°C, tab/Today). */
export function MobileUnderlineTab({ label, active, tone, onClick }: MobileUnderlineTabProps) {
  const look = TONE[tone];
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex cursor-pointer flex-col items-center text-xs leading-[normal] ${look.gap} ${active ? look.on : look.off}`}
    >
      {label}
      <span aria-hidden className={`h-0.5 w-full ${active ? look.rule : 'bg-transparent'}`} />
    </button>
  );
}

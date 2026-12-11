interface UnderlineTabProps {
  label: string;
  active: boolean;
  onClick: () => void;
  /** light = on a dark photo, dark = on a light surface. */
  tone: 'light' | 'dark';
}

const TONE = {
  light: { active: 'text-card', inactive: 'text-card/50', rule: 'bg-sky' },
  dark: { active: 'text-forecast-ink', inactive: 'text-forecast-ink/60 font-medium', rule: 'bg-accent' },
} as const;

/** Text tab with a 2px rule under the active item (forecast tabs, °C / °F switch). */
export function UnderlineTab({ label, active, onClick, tone }: UnderlineTabProps) {
  const colors = TONE[tone];
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex cursor-pointer flex-col items-stretch text-subtitle ${tone === 'dark' ? 'gap-2.5' : 'gap-1.25'} ${active ? `font-semibold ${colors.active}` : colors.inactive}`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <span className={`h-0.5 ${active ? colors.rule : 'bg-transparent'}`} />
    </button>
  );
}

interface MobileConditionStatProps {
  label: string;
  value: string;
  unit: string;
  /** Every stat after the first has a thin divider on its left. */
  divided?: boolean;
}

/** One of the four stats under today's temperature (Figma stat/Wind ...). */
export function MobileConditionStat({ label, value, unit, divided = false }: MobileConditionStatProps) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-0.75 py-0.5 ${divided ? 'border-l border-card/14 pl-2.5' : ''}`}>
      <span className="text-mobile-eyebrow font-medium tracking-mobile-eyebrow text-surface/68 uppercase">{label}</span>
      <span className="flex items-end gap-0.75 whitespace-nowrap">
        <span className="text-xl leading-6 font-medium text-card">{value}</span>
        <span className="text-mobile-fine text-surface/70">{unit}</span>
      </span>
    </div>
  );
}

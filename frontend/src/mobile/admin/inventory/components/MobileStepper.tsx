interface MobileStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Unit after the number in the catalog stepper, e.g. "cans". */
  unit?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  label: string;
}

/** "− n +" control on the mobile Add bundle form. */
export function MobileStepper({ value, onChange, unit, min = 0, max, disabled = false, label }: MobileStepperProps) {
  const button = 'flex h-full w-10 cursor-pointer items-center justify-center text-xl leading-none text-inv-ink disabled:cursor-not-allowed disabled:opacity-40';
  const atMax = max !== undefined && value >= max;
  return (
    <div role="group" aria-label={label} className="flex h-11.5 items-center rounded-card border border-mobile-tab-border bg-white">
      <button type="button" aria-label="Decrease" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className={button}>
        −
      </button>
      <span className="flex-1 text-center text-inv-base font-bold whitespace-nowrap text-inv-ink tabular-nums">
        {value}
        {unit && ` ${unit}`}
      </span>
      <button type="button" aria-label="Increase" disabled={disabled || atMax} onClick={() => onChange(value + 1)} className={button}>
        +
      </button>
    </div>
  );
}

interface QuantityStepperProps {
  value: number;
  /** Small unit after the number, e.g. "cans" (catalog stepper). */
  unit?: string;
  /** field: Bundle quantity box. compact: catalog "Qty per bundle". */
  size?: 'field' | 'compact';
  min?: number;
  max?: number;
  onChange?: (next: number) => void;
}

const LOOK = {
  field: {
    box: 'h-13 rounded-field border-[0.5px] border-black/17 bg-field-fill px-1.5 shadow-raised',
    button: 'h-10 w-10.5 rounded-nav border border-stepper-border bg-field-fill text-page-title',
    value: 'text-body',
  },
  compact: {
    box: 'h-8 w-40.5 rounded-tile border border-catalog-border bg-white',
    button: 'h-full w-9 text-page-title',
    value: 'text-label',
  },
} as const;

/** "− n +" control. */
export function QuantityStepper({ value, unit, size = 'field', min = 1, max, onChange }: QuantityStepperProps) {
  const look = LOOK[size];
  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;
  const decrement = () => {
    if (onChange && !atMin) onChange(value - 1);
  };
  const increment = () => {
    if (onChange && !atMax) onChange(value + 1);
  };

  return (
    <div className={`flex items-center justify-between ${look.box}`}>
      <button
        type="button"
        aria-label="Decrease"
        disabled={atMin}
        onClick={decrement}
        className={`cursor-pointer leading-none font-bold text-navy disabled:cursor-not-allowed disabled:opacity-40 ${look.button}`}
      >
        −
      </button>
      <span className="flex flex-1 items-baseline justify-center gap-3">
        <span className={`font-bold text-legend-ink ${look.value} ${unit ? 'text-navy' : ''}`}>{value}</span>
        {unit && <span className="w-9.5 text-caption text-catalog-ink">{unit}</span>}
      </span>
      <button
        type="button"
        aria-label="Increase"
        disabled={atMax}
        onClick={increment}
        className={`cursor-pointer leading-none font-bold text-navy disabled:cursor-not-allowed disabled:opacity-40 ${look.button}`}
      >
        +
      </button>
    </div>
  );
}

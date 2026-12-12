import chevronIcon from '../../../../assets/records/arrow-down.svg';

const BOX = 'h-11.5 w-full rounded-card border border-mobile-tab-border bg-inv-page px-2.75 text-inv-base text-inv-ink outline-none focus:border-inv-link';

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: 'numeric' | 'text';
}

/** Labelled text box on the mobile Inventory forms. */
export function MobileTextField({ label, value, onChange, placeholder, inputMode = 'text' }: FieldProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-inv-sm font-semibold text-inv-ink">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className={`${BOX} placeholder:text-mobile-tab-text`}
      />
    </label>
  );
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Labelled dropdown on the mobile Inventory forms (native select, styled like the text boxes). */
export function MobileSelectField<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-inv-sm font-semibold text-inv-ink">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className={`${BOX} cursor-pointer appearance-none pr-9`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <img src={chevronIcon} alt="" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-60" />
      </span>
    </label>
  );
}

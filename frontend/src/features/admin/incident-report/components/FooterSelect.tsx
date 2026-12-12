import { useCallback, useId, useRef, useState } from 'react';
import chevronIcon from '../../../../assets/admin/incident-report/chevron-down.svg';
import { useCloseOnOutside } from '../useCloseOnOutside';

interface FooterSelectProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  /** Text on the button when value is not one of the options (an older status, or no unit yet). */
  fallbackLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: T) => void;
}

/**
 * Dropdown in the View Report footer: "Admin decision / status" (menu Figma 2263:14421) and
 * "Assigned response unit" (menu Figma 2263:14424). The menu opens upward, since the footer sits at
 * the bottom of the panel.
 */
export function FooterSelect<T extends string>({
  label,
  options,
  value,
  fallbackLabel,
  placeholder = 'Select…',
  disabled = false,
  onChange,
}: FooterSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  useCloseOnOutside(rootRef, open, useCallback(() => setOpen(false), []));
  const current = options.find((option) => option.value === value)?.label ?? fallbackLabel ?? '';

  return (
    <div ref={rootRef} className="relative flex flex-col gap-2">
      <span id={labelId} className="font-heading text-body font-bold text-review-heading uppercase">
        {label}
      </span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-14.25 w-full cursor-pointer items-center justify-between gap-3 rounded-request border border-field-border bg-white pr-6 pl-6.75 text-left text-card-title text-ticket-reporter hover:bg-notes disabled:opacity-60"
      >
        <span className={`truncate ${current ? '' : 'font-normal text-input-placeholder'}`}>{current || placeholder}</span>
        <img src={chevronIcon} alt="" className={`h-3 w-4.5 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={labelId}
          className="absolute bottom-full left-0 z-10 mb-2 flex w-full flex-col rounded-search bg-white py-3 shadow-raised"
        >
          {options.map((option) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full cursor-pointer px-6.75 py-2 text-left text-card-title font-normal text-black hover:bg-notes ${
                  option.value === value ? 'bg-notes' : ''
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

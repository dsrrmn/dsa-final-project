import type { InputHTMLAttributes } from 'react';
import { RequiredMark } from '../../../../features/queue/components/RequiredMark';

interface MobileRequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
  autoComplete?: string;
}

/** Label and box in the mobile Request sheet, with a red error line under it. */
export function MobileRequestField({
  label,
  placeholder,
  required,
  name,
  value,
  onChange,
  onBlur,
  error,
  inputMode,
  maxLength,
  autoComplete,
}: MobileRequestFieldProps) {
  const errorId = `mobile-${name}-error`;
  return (
    <label className="flex min-w-0 flex-col">
      {/* Fixed label height so boxes line up whether or not the label has the red asterisk. */}
      <span className="ml-3.5 flex h-4.5 items-end text-xs leading-[13px] text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      <input
        type="text"
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        inputMode={inputMode}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`mt-0.5 h-9 w-full rounded-xl border bg-white px-3.5 text-xs text-black outline-none placeholder:text-request-placeholder focus:border-2 focus:px-3.25 ${
          error ? 'border-priority-high-border focus:border-priority-high-border' : 'border-request-border focus:border-primary'
        }`}
      />
      {error && (
        <span id={errorId} role="alert" className="mt-1 ml-3.5 text-mobile-caption leading-tight text-priority-high-border">
          {error}
        </span>
      )}
    </label>
  );
}

import { useId } from 'react';

interface MobileTextFieldProps {
  label: string;
  required?: boolean;
  icon: string;
  iconClass: string;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
  type?: string;
  readOnly?: boolean;
  className?: string;
}

/** Editable mobile form field (label, inset box, icon and input), like the desktop step 01 fields. */
export function MobileTextField({
  label,
  required = false,
  icon,
  iconClass,
  placeholder,
  value,
  onChange,
  type = 'text',
  readOnly = false,
  className = '',
}: MobileTextFieldProps) {
  const inputId = useId();
  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={inputId} className="mb-2.5 text-mobile-field-label font-bold text-navy">
        {label}
        {required && ' *'}
      </label>
      <div
        className={`flex h-mobile-field items-center gap-2 rounded-mobile-field border border-field-border pl-3 shadow-field focus-within:border-primary ${
          readOnly ? 'bg-surface' : 'bg-white'
        }`}
      >
        <span className="flex w-7 shrink-0 justify-center">
          <img src={icon} alt="" className={iconClass} />
        </span>
        {onChange ? (
          <input
            id={inputId}
            type={type}
            value={value ?? ''}
            placeholder={placeholder}
            required={required}
            readOnly={readOnly}
            aria-readonly={readOnly}
            onChange={(event) => onChange(event.target.value)}
            className={`min-w-0 flex-1 bg-transparent pr-2 text-mobile-field outline-none placeholder:text-placeholder ${
              readOnly ? 'cursor-not-allowed text-ink-soft' : 'text-navy'
            }`}
          />
        ) : (
          <span className="truncate pr-2 text-mobile-field text-placeholder">{placeholder}</span>
        )}
      </div>
    </div>
  );
}

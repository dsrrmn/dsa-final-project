import { useId } from 'react';

interface MobileRaisedFieldProps {
  label: string;
  icon: string;
  iconClass: string;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
  /** Height, radius and left padding of the white box. */
  boxClass: string;
  /** Gap between the label and the box. */
  labelClass: string;
  className?: string;
}

/** Editable raised field on step 03.2 (medium label, white raised box), like the desktop raised TextField. */
export function MobileRaisedField({
  label,
  icon,
  iconClass,
  placeholder,
  value,
  onChange,
  boxClass,
  labelClass,
  className = '',
}: MobileRaisedFieldProps) {
  const inputId = useId();
  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={inputId} className={`text-mobile-field font-medium text-navy ${labelClass}`}>
        {label}
      </label>
      <div className={`flex items-center bg-white shadow-raised ${boxClass}`}>
        <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
        {onChange ? (
          <input
            id={inputId}
            type="text"
            value={value ?? ''}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            className="min-w-0 flex-1 bg-transparent pr-3 text-mobile-field text-navy outline-none placeholder:text-placeholder"
          />
        ) : (
          <span className="truncate pr-3 text-mobile-field text-placeholder">{placeholder}</span>
        )}
      </div>
    </div>
  );
}

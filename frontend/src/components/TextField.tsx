import { useId } from 'react';

type TextFieldVariant = 'inset' | 'raised';

interface TextFieldProps {
  label: string;
  /** Adds " *" to the label. */
  required?: boolean;
  icon?: string;
  iconClass?: string;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
  type?: string;
  name?: string;
  /** inset: step 01 fields (bold label, inset well). raised: step 03.2 fields (medium label, white raised box). */
  variant?: TextFieldVariant;
  /** Raised variant only: height, radius, icon gap and left padding of the box. */
  boxClass?: string;
  /** Size of the placeholder text. */
  placeholderClass?: string;
  className?: string;
}

const LABEL: Record<TextFieldVariant, string> = {
  inset: 'mb-3.25 text-card-title font-bold',
  raised: 'mb-1.75 text-card-title leading-normal font-medium',
};

/** Form field with label, box, optional icon and editable input. */
export function TextField({
  label,
  required,
  icon,
  iconClass = 'size-6.25',
  placeholder,
  value,
  onChange,
  type = 'text',
  name,
  variant = 'inset',
  boxClass = 'h-17.5 gap-4.25 rounded-card pl-5.25',
  placeholderClass = 'text-input',
  className = '',
}: TextFieldProps) {
  const inputId = useId();
  const box =
    variant === 'inset'
      ? 'h-14.25 gap-3.5 rounded-pill border border-field-border bg-white pl-4.25 shadow-field'
      : `bg-white shadow-raised ${boxClass}`;

  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={inputId} className={`text-navy ${LABEL[variant]}`}>
        {label}
        {required && ' *'}
      </label>
      <div className={`flex items-center ${box}`}>
        {variant === 'inset' ? (
          <span className="flex w-7 shrink-0 justify-center">{icon && <img src={icon} alt="" className={iconClass} />}</span>
        ) : (
          icon && <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
        )}
        {onChange ? (
          <input
            id={inputId}
            name={name}
            type={type}
            value={value ?? ''}
            placeholder={placeholder}
            required={required}
            onChange={(event) => onChange(event.target.value)}
            className={`min-w-0 flex-1 bg-transparent pr-5 text-navy outline-none placeholder:text-input-placeholder ${placeholderClass}`}
          />
        ) : (
          <span className={`truncate pr-5 text-placeholder ${placeholderClass}`}>{placeholder}</span>
        )}
      </div>
    </div>
  );
}

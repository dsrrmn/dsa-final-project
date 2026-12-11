import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  children: ReactNode;
  /**
   * The child is a single input, select or textarea (default): the label names it, and clicking the label focuses it.
   * Set false for a group of controls such as the quantity stepper, which is named as a group instead.
   */
  control?: boolean;
  /** Marks the field as required with a red asterisk (screen readers get "required" from the input itself). */
  required?: boolean;
}

const LABEL = 'type-label';

/** Bold label above a popup input box. */
export function FormField({ label, children, control = true, required = false }: FormFieldProps) {
  const text = (
    <span className={LABEL}>
      {label}
      {required && (
        <span aria-hidden="true" className="text-red-600">
          {' '}*
        </span>
      )}
    </span>
  );
  if (!control) {
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-field-label">
        {text}
        {children}
      </div>
    );
  }
  return (
    <label className="flex flex-col gap-field-label">
      {text}
      {children}
    </label>
  );
}

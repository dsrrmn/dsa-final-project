import type { InputHTMLAttributes } from 'react';
import { REPORT_CONTROL } from './ReportField';

interface ReportInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  onChange: (value: string) => void;
}

/** White 46px text input used across the desktop report steps. */
export function ReportInput({ onChange, className = '', ...props }: ReportInputProps) {
  return (
    <input
      type="text"
      {...props}
      onChange={(event) => onChange(event.target.value)}
      className={`${REPORT_CONTROL} ${className}`}
    />
  );
}

import type { ReactNode } from 'react';

interface ReportFieldProps {
  label: string;
  /** id of the control, so the label points at it. */
  htmlFor?: string;
  required?: boolean;
  /** Small grey note after the label, e.g. "(Optional)". */
  note?: string;
  className?: string;
  children: ReactNode;
}

/** Label (standard 13px label, red * when required) 6px above its form control. */
export function ReportField({ label, htmlFor, required = false, note, className = '', children }: ReportFieldProps) {
  return (
    <div className={`flex flex-col gap-field-label ${className}`}>
      <label htmlFor={htmlFor} className="flex items-baseline gap-1 type-label">
        {label}
        {required && <span className="text-exit">*</span>}
        {note && <span className="type-caption text-placeholder">{note}</span>}
      </label>
      {children}
    </div>
  );
}

/** Shared look of the white 46px inputs and dropdown triggers (standard control). */
export const REPORT_CONTROL =
  'h-control w-full rounded-field border border-field-border bg-white px-control-x py-control-y type-input outline-none focus-visible:border-primary';

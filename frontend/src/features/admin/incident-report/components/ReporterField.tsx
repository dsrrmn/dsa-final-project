import type { ReactNode } from 'react';

interface ReporterFieldProps {
  label: string;
  value: string;
  /** Icon before the caption (Figma 2263:14416 / 14417 / mobile). */
  icon?: ReactNode;
  className?: string;
}

/** Small grey caption over a bold value, in the reporter and location sections of View Report. */
export function ReporterField({ label, value, icon, className = '' }: ReporterFieldProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {icon}
      <div className="flex min-w-0 flex-col">
        <span className="text-label font-bold text-review-heading uppercase">{label}</span>
        <span className="text-body font-bold text-ticket-reporter">{value || '—'}</span>
      </div>
    </div>
  );
}

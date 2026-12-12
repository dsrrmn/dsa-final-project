import type { ReactNode } from 'react';

interface TicketDetailProps {
  label: string;
  value: string;
  /** Colour and weight of the value, which differ per column in Figma. */
  valueClass: string;
  className?: string;
  /** Extra line under the value (responder name and number under the unit). */
  children?: ReactNode;
}

/** Small caption with a value under it, in the bottom row of a ticket card. */
export function TicketDetail({ label, value, valueClass, className = '', children }: TicketDetailProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-subtitle font-medium text-placeholder">{label}</span>
      <span className={`leading-tight ${valueClass}`}>{value}</span>
      {children}
    </div>
  );
}

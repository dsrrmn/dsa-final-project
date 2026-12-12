import type { ReactNode } from 'react';

interface ReviewSectionProps {
  number: number;
  title: string;
  /** Shown at the right of the title row. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Numbered white card with a grey outline inside View Report, such as "1. Reporter information ..." (Figma 2263:14422). */
export function ReviewSection({ number, title, aside, className = '', children }: ReviewSectionProps) {
  return (
    <section className={`flex flex-col gap-5 rounded-sheet border border-ticket-control-border bg-white px-6.5 pt-5 pb-6 ${className}`}>
      <header className="flex min-h-7.75 items-center justify-between gap-4">
        <h3 className="font-heading text-body font-bold text-review-heading uppercase">
          {number}. {title}
        </h3>
        {aside}
      </header>
      {children}
    </section>
  );
}

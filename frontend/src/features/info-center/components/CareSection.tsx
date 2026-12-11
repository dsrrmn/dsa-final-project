import type { ReactNode } from 'react';

interface CareSectionProps {
  title: string;
  /** Icon before the title; sections with an icon use the larger DO's / DON'Ts heading. */
  icon?: string;
  className?: string;
  children: ReactNode;
}

/** Light inset box inside the first-aid panel (Step-by-Step Care, DO's, DON'Ts). */
export function CareSection({ title, icon, className = '', children }: CareSectionProps) {
  return (
    <section className={`rounded-sheet bg-care pt-4.25 pl-4.5 shadow-field ${className}`}>
      {icon ? (
        <h3 className="flex items-center gap-3 text-card-title leading-8.75 font-bold text-ink">
          <img src={icon} alt="" className="size-8.25" />
          {title}
        </h3>
      ) : (
        <h3 className="text-card-title leading-8.75 font-bold text-ink">{title}</h3>
      )}
      {children}
    </section>
  );
}

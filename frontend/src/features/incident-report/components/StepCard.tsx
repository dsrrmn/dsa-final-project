import type { ReactNode } from 'react';
import type { ProgressStage } from '../types';

interface StepCardProps {
  stage: ProgressStage;
  title: string;
  description: string;
  children: ReactNode;
  /** Usually a <StepFooter />, pinned to the bottom of the card. */
  footer: ReactNode;
}

/** The form card (Figma 643:1527): "STEP X OF 3", title, description, divider, fields and footer. Grows with its content. */
export function StepCard({ stage, title, description, children, footer }: StepCardProps) {
  return (
    <section
      aria-labelledby="report-step-title"
      className="flex flex-col rounded-sheet bg-card px-form-card-x py-form-card-y shadow-raised"
    >
      <p className="type-eyebrow text-primary">STEP {stage} OF 3</p>
      <h2 id="report-step-title" className="mt-1.5 type-card-title">
        {title}
      </h2>
      <p className="mt-1 type-subtitle">{description}</p>
      <hr className="form-divider" />
      <div className="flex flex-col gap-form-row">{children}</div>
      <div className="mt-auto">{footer}</div>
    </section>
  );
}

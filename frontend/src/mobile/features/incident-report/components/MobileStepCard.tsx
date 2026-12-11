import type { ReactNode } from 'react';
import type { ProgressStage } from '../../../../features/incident-report/types';

interface MobileStepCardProps {
  stage: ProgressStage;
  title: string;
  description: string;
  children: ReactNode;
  /** Usually a <MobileStepFooter />, pinned to the bottom of the card. */
  footer: ReactNode;
}

/** White form card: "STEP X OF 3", title, description, divider, fields and footer. */
export function MobileStepCard({ stage, title, description, children, footer }: MobileStepCardProps) {
  return (
    <section
      aria-labelledby="mobile-report-step-title"
      className="flex min-h-mobile-report-card flex-col rounded-mobile-report bg-card px-4 pt-3.5 pb-8 shadow-raised"
    >
      <p className="text-mobile-step-eyebrow font-bold text-primary">STEP {stage} OF 3</p>
      <h1 id="mobile-report-step-title" className="mt-1.5 text-mobile-step-title font-bold text-navy">
        {title}
      </h1>
      <p className="mt-6 text-mobile-field text-placeholder">{description}</p>
      <hr className="mt-6 border-panel-grey" />
      {children}
      <div className="mt-auto pt-6">{footer}</div>
    </section>
  );
}

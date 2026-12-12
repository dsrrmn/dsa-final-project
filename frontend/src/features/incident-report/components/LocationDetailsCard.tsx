import type { ReactNode } from 'react';
import { StepCard } from './StepCard';
import { StepFooter } from './StepFooter';

interface LocationDetailsCardProps {
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  /** Rule above the buttons (the evidence screen has one). */
  divider?: boolean;
  children: ReactNode;
}

/** The step card shared by 03.1 to 03.4 ("Location, Details & Evidence"). */
export function LocationDetailsCard({ onBack, onContinue, continueLabel, continueDisabled, divider, children }: LocationDetailsCardProps) {
  return (
    <StepCard
      stage={3}
      title="Location, Details & Evidence"
      description="Specify the Purok, nearest landmark, category-matched hazard tags, and optional photo or video evidence."
      footer={
        <StepFooter
          onBack={onBack}
          onContinue={onContinue}
          continueLabel={continueLabel}
          continueDisabled={continueDisabled}
          divider={divider}
        />
      }
    >
      {children}
    </StepCard>
  );
}

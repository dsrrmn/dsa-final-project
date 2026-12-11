import { PROGRESS_STAGES } from '../../../data/incidentReport';
import type { ProgressStage } from '../types';
import { StepIndicator } from './StepIndicator';

/** Three-part progress bar above the form card (Figma 643:1514). */
export function StepProgress({ current }: { current: ProgressStage }) {
  return (
    <ol
      aria-label="Report progress"
      className="flex items-center justify-between gap-form-col rounded-search bg-card px-stepper-x py-stepper-y shadow-soft"
    >
      {PROGRESS_STAGES.map(({ stage, title, subtitle }) => (
        <StepIndicator
          key={stage}
          number={stage}
          title={title}
          subtitle={subtitle}
          state={stage < current ? 'done' : stage === current ? 'current' : 'upcoming'}
        />
      ))}
    </ol>
  );
}

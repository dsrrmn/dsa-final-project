type StepState = 'done' | 'current' | 'upcoming';

interface StepIndicatorProps {
  number: number;
  title: string;
  subtitle: string;
  state: StepState;
}

const CIRCLE: Record<StepState, string> = {
  done: 'bg-success text-white',
  current: 'bg-primary text-white',
  upcoming: 'bg-surface text-black',
};

/** Numbered circle with a title and subtitle in the progress bar. Only the current step is bold. */
export function StepIndicator({ number, title, subtitle, state }: StepIndicatorProps) {
  return (
    <li aria-current={state === 'current' ? 'step' : undefined} className="flex min-w-0 items-center gap-3">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full font-heading text-card-title tabular-nums ${CIRCLE[state]}`}>
        {number}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={`type-row-title ${state === 'current' ? 'font-bold text-navy' : 'text-step-muted'}`}>
          {title}
        </span>
        <span className="type-caption whitespace-pre text-step-muted">{subtitle}</span>
      </span>
    </li>
  );
}

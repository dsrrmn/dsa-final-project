import { Button } from '../../../components/Button';

interface StepFooterProps {
  /** Omit on the first step, which has no Back button. */
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  /** Rule above the buttons (steps 01, 02 and the evidence screen). */
  divider?: boolean;
}

/** Back + Continue row shared by every form step. */
export function StepFooter({
  onBack,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled = false,
  divider = false,
}: StepFooterProps) {
  return (
    <div className={divider ? '' : 'pt-form-row'}>
      {divider && <hr className="form-divider" />}
      <div className="flex items-center">
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
        )}
        <Button className="ml-auto" onClick={onContinue} disabled={continueDisabled}>
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}

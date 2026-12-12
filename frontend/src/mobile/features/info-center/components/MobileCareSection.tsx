import type { CareItem } from '../../../../types/infoCenter';

interface MobileCareAdviceProps {
  title: string;
  /** DO's / DON'Ts icon, shown before the heading. */
  icon: string;
  items: readonly CareItem[];
  /** Bold the lead phrase of each bullet (Figma bolds DO's, not DON'Ts). */
  boldLabels?: boolean;
}

/** Grey inset box in the first-aid popup with the DO's or DON'Ts list (Figma do's / dont). */
export function MobileCareAdvice({ title, icon, items, boldLabels = true }: MobileCareAdviceProps) {
  return (
    <section className="rounded-info bg-surface px-4 pt-3.5 pb-5 text-ink shadow-mobile-info-inset">
      <h3 className="flex items-center gap-2.5 m-type-card-title">
        <img src={icon} alt="" className="size-8.25" />
        {title}
      </h3>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5.5 m-type-body">
        {items.map((item) => (
          <li key={item.label}>
            {boldLabels ? <strong className="font-bold">{item.label}:</strong> : `${item.label}:`} {item.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

interface MobileCareStepsProps {
  steps: readonly CareItem[];
  /** One illustration per step, shown above it. */
  images: readonly string[];
}

/**
 * Step-by-step box in the first-aid popup (Figma stepbystep): each step is a 150px picture,
 * then the numbered step title and its text, centred.
 */
export function MobileCareSteps({ steps, images }: MobileCareStepsProps) {
  return (
    <ol aria-label="Step-by-step care" className="flex flex-col gap-8 rounded-info bg-surface px-4 pt-6 pb-8 m-type-body text-ink shadow-mobile-info-inset">
      {steps.map((step, index) => (
        <li key={step.label} className="flex flex-col items-center text-center">
          {images[index] && (
            <img src={images[index]} alt="" className="size-mobile-aid-step-image object-cover shadow-inset" />
          )}
          <p className="mt-3 m-type-card-title">
            {index + 1}. {step.label}
          </p>
          <p className="mt-1">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

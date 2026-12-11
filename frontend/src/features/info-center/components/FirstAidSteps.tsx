import type { CareItem } from '../../../types/infoCenter';

interface FirstAidStepsProps {
  steps: readonly CareItem[];
  /** One illustration per step, in step order. */
  images: readonly string[];
}

/** Scrolling list of numbered first-aid steps, each under its illustration (Figma firstaid/info). */
export function FirstAidSteps({ steps, images }: FirstAidStepsProps) {
  return (
    <section
      aria-label="Step-by-step care"
      className="min-w-0 flex-1 overflow-y-auto rounded-sheet bg-care px-10 pt-7.5 pb-10 shadow-field"
    >
      <ol className="flex flex-col gap-20">
        {steps.map((step, index) => (
          <li key={step.label} className="flex flex-col items-center text-center text-advice text-ink">
            {images[index] && (
              <div className="relative size-aid-photo shrink-0">
                <img src={images[index]} alt="" className="size-full object-cover" />
                <div className="absolute inset-0 shadow-field" />
              </div>
            )}
            <h3 className="mt-6 font-bold">
              {index + 1}. {step.label}
            </h3>
            <p className="font-medium">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

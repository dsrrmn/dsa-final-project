import { SUGGESTED_HOTLINES } from '../../../data/reportStepThree';
import { SuggestedHotlineCard } from './SuggestedHotlineCard';

/** Step 03.1 suggested hotlines (Figma 1:15). The 911 card is dark; the last card spans the row. */
export function SuggestedHotlines() {
  const last = SUGGESTED_HOTLINES.length - 1;

  return (
    <section aria-labelledby="suggested-hotlines" className="flex flex-col gap-field-label">
      <div className="flex items-baseline">
        <h3 id="suggested-hotlines" className="type-section-header text-navy">
          SUGGESTED EMERGENCY HOTLINES (BACACAY &amp; NATIONAL)
        </h3>
        <span className="ml-auto type-caption text-subtitle-ink">Click card to copy number</span>
      </div>
      <div className="grid grid-cols-2 gap-row-gap">
        {SUGGESTED_HOTLINES.map((hotline, index) => (
          <SuggestedHotlineCard
            key={hotline.id}
            hotline={hotline}
            highlighted={index === 0}
            className={index === last ? 'col-span-2' : ''}
          />
        ))}
      </div>
    </section>
  );
}

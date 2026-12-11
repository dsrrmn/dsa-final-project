import hintIcon from '../../../../assets/incident-report/hint.png';
import { SUGGESTED_HOTLINES } from '../../../../data/reportStepThree';
import { MobileSuggestedHotlineCard } from './MobileSuggestedHotlineCard';

/** Step 03.1 suggested hotlines, one per row (911 shown highlighted, as in Figma). */
export function MobileSuggestedHotlines() {
  return (
    <section aria-labelledby="mobile-suggested-hotlines">
      <div className="flex gap-1">
        <span className="mt-1 size-2.5 shrink-0 rounded-full bg-success" />
        <h2 id="mobile-suggested-hotlines" className="text-mobile-hotline-name font-bold text-navy">
          SUGGESTED EMERGENCY HOTLINES (BACACAY &amp; NATIONAL)
        </h2>
      </div>
      <p className="mt-1 text-right text-mobile-fine font-semibold text-primary">Tap number to call or copy</p>
      <div className="-mx-1.5 mt-2 flex flex-col gap-5.5">
        {SUGGESTED_HOTLINES.map((hotline, index) => (
          <MobileSuggestedHotlineCard key={hotline.id} hotline={hotline} highlighted={index === 0} />
        ))}
      </div>
      <p className="-mx-1.5 mt-6 flex items-center gap-3 rounded-search bg-hint px-3.5 py-4 text-mobile-hint text-placeholder shadow-inset-sm">
        <img src={hintIcon} alt="" className="size-7 shrink-0 self-start" />
        These are possible emergency hotlines you may contact directly depending on the type of incident or disaster,
        before or after submitting your Barangay report below.
      </p>
    </section>
  );
}

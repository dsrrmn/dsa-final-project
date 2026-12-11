import { useState } from 'react';
import type { DisasterGuide, GuidePhase } from '../../types/infoCenter';
import { DownloadPdfButton } from './components/DownloadPdfButton';
import { GuideContent } from './components/GuideContent';
import { PhaseTabs } from './components/PhaseTabs';

interface DisasterGuidePageProps {
  guide: DisasterGuide;
}

/**
 * One page for all six disaster guides (Figma Typhoon, Volcanic, ... guide components).
 * The text sits in an inset box on the left; the phase's photo column (Figma 2338:5933-6262)
 * and Download PDF on the right.
 * A single phase state drives the tabs, the text and the photos, so they always match.
 */
export function DisasterGuidePage({ guide }: DisasterGuidePageProps) {
  const [phase, setPhase] = useState<GuidePhase>('before');
  const [topImage, bottomImage] = guide.images[phase];

  return (
    <div className="page-canvas">
      <article className="flex h-guide-h flex-col rounded-sheet bg-white pb-4 shadow-raised">
        <header className="flex h-14.25 shrink-0 items-center border-b border-navy px-card">
          <h2 className="type-section-header text-navy">
            {guide.title}
          </h2>
        </header>
        <div className="mx-6.75 mt-5">
          <PhaseTabs active={phase} onChange={setPhase} />
        </div>
        <div className="mt-3.75 flex min-h-0 flex-1 gap-3.25 pr-6.75 pl-5.5">
          <div className="relative flex min-w-0 flex-1 flex-col rounded-sheet bg-panel-grey/25 py-3.25 shadow-field">
            <GuideContent phase={phase} content={guide.phases[phase]} />
          </div>
          {/* The two photos are cut from the Figma column with their rounded corners, inset
              shadow and spacing baked in, so they stack edge to edge above the button. */}
          <div className="flex w-guide-side shrink-0 flex-col">
            <img src={topImage} alt="" className="block h-auto w-full shrink-0" />
            <img src={bottomImage} alt="" className="block h-auto w-full shrink-0" />
            <div className="mt-auto pt-3">
              <DownloadPdfButton guide={guide} />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

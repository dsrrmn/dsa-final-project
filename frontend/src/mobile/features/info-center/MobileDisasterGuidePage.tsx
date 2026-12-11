import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import downloadIcon from '../../../assets/info-center/download.svg';
import { DISASTER_GUIDES } from '../../../data/guides';
import { downloadGuidePdf } from '../../../features/info-center/guidePdf';
import { useWithBase } from '../../../lib/routeBase';
import { ROUTES } from '../../../routes';
import type { DisasterGuide, GuidePhase } from '../../../types/infoCenter';

const PHASES: readonly { key: GuidePhase; label: string }[] = [
  { key: 'before', label: 'BEFORE' },
  { key: 'during', label: 'DURING' },
  { key: 'after', label: 'AFTER' },
];

/** /information-center/:topic on mobile: the same six guides and text as desktop, sized for a phone. */
export function MobileDisasterGuideRoute() {
  const { topic } = useParams();
  const withBase = useWithBase();
  const guide = DISASTER_GUIDES.find((item) => item.topic === topic);
  if (!guide) return <Navigate to={withBase(ROUTES.infoCenter)} replace />;
  // key resets the phase to BEFORE when switching guides.
  return <MobileDisasterGuidePage key={guide.topic} guide={guide} />;
}

function MobileDisasterGuidePage({ guide }: { guide: DisasterGuide }) {
  const [phase, setPhase] = useState<GuidePhase>('before');
  const [downloading, setDownloading] = useState(false);
  const content = guide.phases[phase];

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadGuidePdf(guide);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col px-4.5 pt-4 pb-14">
      <article className="flex flex-col rounded-info bg-white pb-4 shadow-raised">
        <header className="flex h-10 items-center border-b border-navy px-4">
          <h1 className="font-display text-base leading-none font-extrabold tracking-heading text-navy uppercase">
            {guide.title}
          </h1>
        </header>

        <div
          role="tablist"
          aria-label="Guide phase"
          className="mx-3 mt-3 grid h-10 grid-cols-3 items-center gap-2 rounded-full bg-surface px-1.5 shadow-raised"
        >
          {PHASES.map((item) => {
            const active = item.key === phase;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                id={`mobile-guide-tab-${item.key}`}
                aria-selected={active}
                aria-controls="mobile-guide-panel"
                onClick={() => setPhase(item.key)}
                className={`h-7.5 cursor-pointer rounded-full text-xs font-extrabold transition-colors ${
                  active ? 'bg-primary text-white shadow-raised' : 'text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          id="mobile-guide-panel"
          role="tabpanel"
          aria-labelledby={`mobile-guide-tab-${phase}`}
          className="mt-4 flex flex-col gap-3 px-4 font-display text-sm leading-5.5 text-black"
        >
          {content.intro && <p className="font-bold italic">{content.intro}</p>}
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-bold">{section.title}:</h2>
              <ul className="list-disc pl-5">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <button
          type="button"
          disabled={downloading}
          onClick={() => void handleDownload()}
          aria-label={`Download ${guide.title} as PDF`}
          className="mx-4 mt-5 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white shadow-raised hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <img src={downloadIcon} alt="" className="size-5.5" />
          {downloading ? 'Preparing PDF...' : 'Download PDF'}
        </button>
      </article>
    </div>
  );
}

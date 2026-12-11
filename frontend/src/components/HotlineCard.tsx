import copyIcon from '../assets/dashboard/copy-dark.png';
import { useCopyFeedback } from '../lib/useCopyFeedback';
import type { HotlineEntry } from '../types/dashboard';

interface HotlineCardProps {
  hotline: HotlineEntry;
}

/** Hotlines page card: logo, agency name, number, and a Copy button (Figma 806:5098, Call removed per Kath). */
export function HotlineCard({ hotline }: HotlineCardProps) {
  const { copied, copy } = useCopyFeedback(hotline.number);

  return (
    <article className="flex h-hotline-card items-center gap-4 rounded-pill bg-white px-section shadow-raised">
      <span className="flex h-26.25 w-hotline-logo shrink-0 items-center justify-center overflow-hidden rounded-full border-3 border-ink/20 bg-white shadow-inset">
        {hotline.logo && <img src={hotline.logo} alt="" className="size-24 object-contain" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="type-card-title text-black">{hotline.name}</h3>
        <p className="font-heading text-kpi-value text-black tabular-nums">{hotline.number}</p>
      </div>
      {/* Same tint as the dashboard copy icons while pressed and for 2 seconds after. */}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${hotline.name} number copied` : `Copy ${hotline.name} number`}
        aria-live="polite"
        className={`flex h-10.25 w-hotline-action shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-card type-button shadow-card transition ${
          copied ? 'bg-navy/15 text-ink' : 'bg-white text-ink hover:bg-surface active:bg-navy/15'
        }`}
      >
        Copy
        <img src={copyIcon} alt="" className="size-4.75" />
      </button>
    </article>
  );
}

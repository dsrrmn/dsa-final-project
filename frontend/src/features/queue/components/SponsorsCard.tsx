import { useAutoCarousel } from '../../../lib/useAutoCarousel';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';
import type { Sponsor, SponsorId } from '../../../data/queue';

interface SponsorsCardProps {
  /** "View All Goods" link (Figma 1375:4905). */
  onViewAll: () => void;
  /** Clicking the logo opens that sponsor's Donated Relief Items popup. */
  onOpenSponsor: (id: SponsorId) => void;
  /** Sponsors to show (from useSponsors). */
  sponsors: readonly Sponsor[];
}

/**
 * "SPONSORS" carousel (Figma Frame 43, 1221:5084). Moves to the next sponsor every 4 seconds with a fade, without stopping;
 * the arrows still switch slides (wrapping around) and restart the 4 seconds.
 */
export function SponsorsCard({ onViewAll, onOpenSponsor, sponsors }: SponsorsCardProps) {
  const carousel = useAutoCarousel(sponsors.length, { intervalMs: 4000, fadeMs: 300 });
  const sponsor = sponsors[carousel.index];

  if (!sponsor) return null;

  return (
    <section
      aria-labelledby="sponsors-title"
      aria-roledescription="carousel"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-pill border border-aq-table-border bg-white pt-7 pb-6"
    >
      <h2 id="sponsors-title" className="text-black type-card-title">
        SPONSORS
      </h2>
      <button
        type="button"
        onClick={() => onOpenSponsor(sponsor.id)}
        aria-label={`See items donated by ${sponsor.name}`}
        aria-live="off"
        className={`cursor-pointer ${sponsor.logoClass} transition-opacity duration-300 ease-in-out motion-reduce:transition-none ${carousel.visible ? 'opacity-100' : 'opacity-0'}`}
      >
        <img src={sponsor.logo} alt={sponsor.logoAlt} className="size-full object-contain" />
      </button>
      <button
        type="button"
        onClick={onViewAll}
        className="absolute top-7.75 right-8 cursor-pointer font-sans text-caption font-bold text-sponsor-link hover:underline"
      >
        View All Goods
      </button>
      <p className="mt-auto text-body text-black">Thank you for your service!</p>
      <button
        type="button"
        aria-label="Previous sponsor"
        onClick={carousel.previous}
        className="absolute top-30.75 left-6.25 size-9.25 cursor-pointer"
      >
        <img src={prevIcon} alt="" className="size-full" />
      </button>
      <button
        type="button"
        aria-label="Next sponsor"
        onClick={carousel.next}
        className="absolute top-30.75 right-6.25 size-9.25 cursor-pointer"
      >
        <img src={nextIcon} alt="" className="size-full" />
      </button>
    </section>
  );
}

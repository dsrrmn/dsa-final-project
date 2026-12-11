import { Link } from 'react-router';
import heroPhoto from '../../../assets/auth/hero.png';
import chevronIcon from '../../../assets/queue/chevron-right.svg';
import { ROUTES } from '../../../routes';

interface RegisterBannerProps {
  /** Where the arrow leads. Defaults to the public Queue. */
  queueTo?: string;
}

/**
 * "Relief Goods is Now Ready" banner (Figma 413:568), shown before households register.
 * Lighthouse photo under an 80% navy wash, with a solid navy arrow block that opens the Queue.
 */
export function RegisterBanner({ queueTo = ROUTES.queue }: RegisterBannerProps) {
  return (
    <section
      aria-label="Relief goods distribution"
      className="relative flex h-weather overflow-hidden rounded-card bg-navy text-white shadow-card"
    >
      <img src={heroPhoto} alt="" className="absolute inset-0 size-full object-cover object-[50%_27%]" />
      <div aria-hidden className="absolute inset-0 bg-navy/80" />
      <div className="relative flex min-w-0 flex-1 flex-col justify-center pl-14.75 pr-8">
        <h2 className="text-ready-title font-medium">Relief Goods is Now Ready</h2>
        <p className="text-ready-sub">Distribution for Barangay 1 Residents has begun - check schedule and pick up points</p>
      </div>
      <Link
        to={queueTo}
        aria-label="Check schedule and pick up points"
        className="relative flex h-full w-queue-link shrink-0 items-center justify-center bg-navy hover:brightness-125"
      >
        <img src={chevronIcon} alt="" className="h-13 w-8" />
      </Link>
    </section>
  );
}

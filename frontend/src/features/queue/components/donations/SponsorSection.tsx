import { sponsorTotal, type Sponsor } from '../../../../data/queue';
import { ItemCard } from './ItemCard';

interface SponsorSectionProps {
  sponsor: Sponsor;
  /** Opens this sponsor's Donated Relief Items popup. */
  onOpen: () => void;
}

/** One sponsor block in View All Goods: name, description, units badge and item cards (Figma 1354:7021). */
export function SponsorSection({ sponsor, onOpen }: SponsorSectionProps) {
  return (
    <section
      aria-label={sponsor.name}
      className="relative h-72 shrink-0 rounded-aid border border-sponsor-border bg-sponsor-section px-11 pt-7.75"
    >
      <button type="button" onClick={onOpen} className="cursor-pointer text-left hover:underline">
        <h3 className="text-display leading-tight font-bold text-black">{sponsor.name}</h3>
      </button>
      <p className="text-body text-donation-muted">{sponsor.description}</p>
      <span className="absolute top-14 right-14.75 flex h-7.75 items-center rounded-full bg-primary px-5 text-body font-bold text-white">
        {sponsorTotal(sponsor)} Units Donated
      </span>
      <ul className="absolute right-9.75 bottom-10 left-9.25 grid grid-cols-3 gap-4.5">
        {sponsor.items.map((item) => (
          <ItemCard key={item.name} item={item} />
        ))}
      </ul>
    </section>
  );
}

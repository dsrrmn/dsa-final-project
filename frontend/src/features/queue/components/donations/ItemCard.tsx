import type { DonatedItem } from '../../../../data/queue';
import { CategoryTag } from './CategoryTag';

/** One donated item in View All Goods: name, category tag, quantity and unit (Figma 1354:7025). */
export function ItemCard({ item }: { item: DonatedItem }) {
  return (
    <li className="relative h-27.25 rounded-search border border-sponsor-border bg-white px-5 pt-4">
      <p className="pr-4 text-label leading-snug text-black">{item.name}</p>
      <span className="absolute bottom-4.5 left-5">
        <CategoryTag category={item.category} />
      </span>
      <span className="absolute right-5 bottom-4 flex flex-col items-end text-subtitle leading-tight">
        <span className="font-bold tracking-wider text-black">{item.quantity}</span>
        <span className="text-donation-unit uppercase">{item.unit}</span>
      </span>
    </li>
  );
}

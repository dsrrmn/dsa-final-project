import { DONATION_CATEGORY_LABELS, type DonationCategory } from '../../../../data/queue';

/** Green category tag on a View All Goods item card (FOOD, BEVERAGES, MEDICAL, RESCUE GEAR, MEDICINE, OTHERS). */
export function CategoryTag({ category }: { category: DonationCategory }) {
  return (
    <span className="inline-flex h-6.25 items-center rounded-chip bg-category-tag px-2.5 text-subtitle font-bold tracking-wider text-category-tag-ink">
      {DONATION_CATEGORY_LABELS[category].toUpperCase()}
    </span>
  );
}

import type { CareItem } from '../../../types/infoCenter';

interface CareListProps {
  items: readonly CareItem[];
  /** Number the items (Step-by-Step Care) instead of using bullets. */
  ordered?: boolean;
}

/** First-aid advice with a bold lead phrase on each item, as bullets or as numbered steps. */
export function CareList({ items, ordered = false }: CareListProps) {
  const List = ordered ? 'ol' : 'ul';
  return (
    <List className={`${ordered ? 'list-decimal' : 'list-disc'} pl-6 text-advice font-medium text-ink`}>
      {items.map((item) => (
        <li key={item.label}>
          <strong className="font-bold">{item.label}:</strong> {item.text}
        </li>
      ))}
    </List>
  );
}

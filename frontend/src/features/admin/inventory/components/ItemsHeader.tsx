import { PageHeader } from '../../../../components/PageHeader';

interface ItemsHeaderProps {
  count: number;
}

/** Page header of the Inventory Items tab: title and the number of items shown. */
export function ItemsHeader({ count }: ItemsHeaderProps) {
  return (
    <PageHeader
      title="INVENTORY ITEMS"
      subtitle={
        <span className="tabular-nums">
          {count} {count === 1 ? 'relief item' : 'relief items'} in stock for Barangay 1, Bacacay
        </span>
      }
    />
  );
}

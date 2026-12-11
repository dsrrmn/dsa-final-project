export type ItemSortMode = 'default' | 'name' | 'qty-asc' | 'qty-desc' | 'exp-asc';

/** Every sort, listed in the Sort menu so any order can be picked directly (desktop and mobile). */
export const SORT_OPTIONS: readonly { value: ItemSortMode; label: string }[] = [
  { value: 'default', label: 'Newest first' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'qty-asc', label: 'Quantity: low to high' },
  { value: 'qty-desc', label: 'Quantity: high to low' },
  { value: 'exp-asc', label: 'Expiration: soonest first' },
];

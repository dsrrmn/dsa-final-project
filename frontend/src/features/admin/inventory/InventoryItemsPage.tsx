import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  ITEM_GROUP_CHIPS,
  OTHERS_MENU,
  itemGroupOf,
  matchesItemGroup,
  type ItemGroupFilter,
} from '../../../data/admin/inventory';
import { describeApiError } from '../../../services/api';
import { fetchInventoryItems, toUiInventoryItem, type ItemSort } from '../../../services/inventoryApi';
import { CategoryChips } from './components/CategoryChips';
import { ItemArchiveModal } from './components/ItemArchiveModal';
import { ItemFormModal, type EditableItem } from './components/ItemFormModal';
import { ItemRow } from './components/ItemRow';
import { ItemsHeader } from './components/ItemsHeader';
import { ItemsTableHeader } from './components/ItemsTableHeader';
import { ItemsToolbar, type ItemSortMode } from './components/ItemsToolbar';

type LoadedUiItem = ReturnType<typeof toUiInventoryItem>;

function readCategory(value: string | null): ItemGroupFilter {
  return [...ITEM_GROUP_CHIPS, ...OTHERS_MENU].find((chip) => chip.key === value)?.key ?? 'all';
}

/** Backend sort for each mode. Rows stay grouped by status (Expired, Out, Low, In) and are sorted within each group. */
const BACKEND_SORT: Record<ItemSortMode, { sort: ItemSort; dir: 'asc' | 'desc' }> = {
  default: { sort: 'newest', dir: 'asc' },
  name: { sort: 'name', dir: 'asc' },
  'qty-asc': { sort: 'quantity', dir: 'asc' },
  'qty-desc': { sort: 'quantity', dir: 'desc' },
  'exp-asc': { sort: 'expiration', dir: 'asc' },
};

/**
 * Inventory - Items tab (Figma 2370:6267): live items from Spring Boot (search by name, SKU, brand, product or
 * supplier; sorted by the backend within each status group), category chips, Excel export, the Add new item /
 * Edit Item popups and the Item Archive.
 */
export function InventoryItemsPage() {
  const [params] = useSearchParams();
  const category = readCategory(params.get('category'));
  const [items, setItems] = useState<LoadedUiItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<ItemSortMode>('default');
  const [form, setForm] = useState<'add' | EditableItem | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // True until the first load finishes, so an empty list is not shown as "no items" while loading.
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async (query: string, mode: ItemSortMode) => {
    try {
      const raw = await fetchInventoryItems({ search: query.trim() || undefined, ...BACKEND_SORT[mode] });
      setItems(raw.map(toUiInventoryItem));
      setError(null);
    } catch (err) {
      setError(describeApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadItems(searchQuery, sortMode);
    }, searchQuery.trim() ? 200 : 0);
    return () => clearTimeout(timer);
  }, [searchQuery, sortMode, loadItems]);

  // The backend already sorted the rows; only the category filter runs here.
  const visibleItems = useMemo(
    () => items.filter((item) => matchesItemGroup(category, itemGroupOf(item.backendCategory))),
    [items, category],
  );

  const reload = () => void loadItems(searchQuery, sortMode);

  return (
    <>
      <ItemsHeader count={visibleItems.length} />
      <div className="flex flex-col page-canvas">
        <div className="mt-1.75">
          <ItemsToolbar
            onAdd={() => setForm('add')}
            onArchive={() => setArchiveOpen(true)}
            searchQuery={searchQuery}
            onSearch={setSearchQuery}
            sortMode={sortMode}
            onSortChange={setSortMode}
          />
        </div>
        <div className="mt-6.25">
          <CategoryChips active={category} />
        </div>

        {error && (
          <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6">
          <ItemsTableHeader />
        </div>
        {loading ? (
          <p role="status" className="mt-6 text-subtitle font-medium text-legend-ink/60">
            Loading items...
          </p>
        ) : visibleItems.length === 0 ? (
          <p className="mt-6 text-subtitle font-medium text-legend-ink/60">
            {searchQuery.trim() ? (
              <>
                No items match &ldquo;{searchQuery.trim()}&rdquo;{category === 'all' ? '' : ' in this category'}.{' '}
                <button type="button" onClick={() => setSearchQuery('')} className="cursor-pointer font-semibold text-navy underline underline-offset-2">
                  Clear search
                </button>
              </>
            ) : items.length > 0 ? (
              'No items in this category yet.'
            ) : (
              <>No items yet. Click &ldquo;+ Add&rdquo; to register relief supplies.</>
            )}
          </p>
        ) : (
          <ul className="flex flex-col gap-5.75">
            {visibleItems.map((item) => (
              <li key={item.id}>
                <ItemRow
                  item={
                    // Under the Equipment chip the category column shows the equipment type instead.
                    category === 'equipment' && item.subcategory ? { ...item, groupLabel: item.subcategory } : item
                  }
                  onEdit={() => setForm(item)}
                />
              </li>
            ))}
          </ul>
        )}
        {archiveOpen && <ItemArchiveModal onClose={() => setArchiveOpen(false)} onRecovered={reload} />}
        {form && (
          <ItemFormModal item={form === 'add' ? undefined : form} onClose={() => setForm(null)} onSaved={reload} />
        )}
      </div>
    </>
  );
}

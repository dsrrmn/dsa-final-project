import { useEffect, useRef, useState } from 'react';
import addIcon from '../../../../assets/admin/inventory/add.svg';
import archiveIcon from '../../../../assets/admin/inventory/archive.svg';
import exportIcon from '../../../../assets/admin/inventory/export.svg';
import filterIcon from '../../../../assets/admin/inventory/filter.svg';
import { SearchInput } from '../../../../components/SearchInput';
import { useExcelExport } from '../toast/useExcelExport';
import { ToolbarButton } from './ToolbarButton';

import { SORT_OPTIONS, type ItemSortMode } from './sortOptions';

export type { ItemSortMode };

interface ItemsToolbarProps {
  /** Opens the Add new item popup. Left out in the Mayor view, which hides Add. */
  onAdd?: () => void;
  /** Opens the Item Archive popup. */
  onArchive: () => void;
  /** Current search text (kept here so "Clear search" can empty the box). */
  searchQuery: string;
  /** Live search query callback (Trie prefix search). */
  onSearch: (query: string) => void;
  sortMode: ItemSortMode;
  onSortChange: (mode: ItemSortMode) => void;
}

/** Search bar plus Sort, Archive, Export Excel and Add (Figma 2370:6267). */
export function ItemsToolbar({ onAdd, onArchive, searchQuery, onSearch, sortMode, onSortChange }: ItemsToolbarProps) {
  const { exporting, exportExcel } = useExcelExport();

  return (
    <div className="flex items-center justify-between">
      <SearchInput
        variant="pill"
        label="Search items"
        placeholder="Search items (e.g., Family Food Pack, Trauma Kit, SKU-104)..."
        value={searchQuery}
        onSearch={onSearch}
      />
      <div className="flex items-center gap-1.5">
        <SortMenu value={sortMode} onChange={onSortChange} />
        <ToolbarButton label="Archive" icon={archiveIcon} iconClass="size-icon-lg" onClick={onArchive} />
        <ToolbarButton
          label={exporting ? 'Exporting...' : 'Export Excel'}
          icon={exportIcon}
          iconClass="size-icon-lg"
          onClick={exportExcel}
          className="pl-3"
        />
        {onAdd && <ToolbarButton label="Add" icon={addIcon} iconClass="size-icon-md" onClick={onAdd} className="text-body" />}
      </div>
    </div>
  );
}

/** Sort button that opens a list of every sort order, the current one checked. */
function SortMenu({ value, onChange }: { value: ItemSortMode; onChange: (mode: ItemSortMode) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-11.25 cursor-pointer items-center gap-2.5 rounded-full bg-navy pr-4 pl-4 text-body whitespace-nowrap text-white hover:brightness-125"
      >
        <img src={filterIcon} alt="" className="size-icon-lg object-contain" />
        Sort: {current.label}
      </button>
      {open && (
        <ul
          role="menu"
          aria-label="Sort items"
          className="absolute top-full right-0 z-30 mt-2 w-64 overflow-hidden rounded-field border border-black/10 bg-white py-1 shadow-[0_12px_32px_0_rgb(5_26_48/0.18)]"
        >
          {SORT_OPTIONS.map((option) => (
            <li key={option.value} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={option.value === value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-subtitle hover:bg-navy/5 ${
                  option.value === value ? 'font-bold text-navy' : 'font-medium text-legend-ink'
                }`}
              >
                {option.label}
                {option.value === value && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

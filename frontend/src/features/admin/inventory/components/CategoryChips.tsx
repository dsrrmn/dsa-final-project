import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ITEM_GROUP_CHIPS, OTHERS_MENU, type ItemGroupFilter } from '../../../../data/admin/inventory';

interface CategoryChipsProps {
  active: ItemGroupFilter;
}

const CHIP = 'flex h-7 items-center rounded-info px-5.5 text-label whitespace-nowrap text-white';

function hrefFor(key: ItemGroupFilter): string {
  return key === 'all' ? '?' : `?category=${key}`;
}

/**
 * Category filter chips (Figma 2370:6363) for the backend categories: All, Food, Beverages, Medicine, Equipment and
 * Others ▾ (Shelter Materials, Clothing, Hygiene Supplies).
 * Each chip links to ?category=…; Others opens a menu of the groups it covers.
 */
export function CategoryChips({ active }: CategoryChipsProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const othersActive = OTHERS_MENU.some((entry) => entry.key === active);
  const othersLabel = OTHERS_MENU.find((entry) => entry.key === active)?.label ?? 'Others';

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <nav aria-label="Item categories" className="flex gap-2.25 pl-0.5">
      {ITEM_GROUP_CHIPS.map((chip) => {
        const isActive = chip.key === active;
        return (
          <Link
            key={chip.key}
            to={hrefFor(chip.key)}
            aria-current={isActive ? 'page' : undefined}
            className={`${CHIP} ${isActive ? 'bg-navy' : 'bg-ink-soft hover:bg-navy/80'}`}
          >
            {chip.label}
          </Link>
        );
      })}
      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-current={othersActive ? 'page' : undefined}
          onClick={() => setOpen((prev) => !prev)}
          className={`${CHIP} cursor-pointer gap-2 pr-3 ${othersActive ? 'bg-navy' : 'bg-ink-soft hover:bg-navy/80'}`}
        >
          {othersLabel}
          <span aria-hidden className={`text-body transition-transform ${open ? 'rotate-180' : ''}`}>
            ▾
          </span>
        </button>
        {open && (
          <ul
            role="menu"
            className="absolute top-full left-0 z-20 mt-1.5 min-w-52 overflow-hidden rounded-card border border-catalog-border bg-white py-1 shadow-raised"
          >
            {OTHERS_MENU.map((entry) => (
              <li key={entry.key} role="none">
                <Link
                  role="menuitem"
                  to={hrefFor(entry.key)}
                  onClick={() => setOpen(false)}
                  className={`block px-row-x py-compact-y text-label text-navy hover:bg-surface ${entry.key === active ? 'bg-surface font-bold' : ''}`}
                >
                  {entry.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}

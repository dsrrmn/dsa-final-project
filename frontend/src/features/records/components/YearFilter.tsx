import { useEffect, useRef, useState } from 'react';
import arrowDownIcon from '../../../assets/records/arrow-down.svg';

interface YearFilterProps {
  years: readonly number[];
  selectedYear: number | null;
  onChange: (year: number | null) => void;
}

/** Historical Records year dropdown. */
export function YearFilter({ years, selectedYear, onChange }: YearFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [open]);

  const choose = (year: number | null) => {
    onChange(year);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-13 w-records-filter cursor-pointer items-center justify-between rounded-pill border border-outline bg-card pr-2.75 pl-4.75 text-card-title font-semibold text-filter-ink shadow-chip hover:bg-white"
      >
        {selectedYear ?? 'All years'}
        <img src={arrowDownIcon} alt="" className="size-4.75" />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Filter by year"
          className="absolute top-full right-0 z-50 mt-1.5 max-h-72 w-records-filter overflow-y-auto rounded-card border border-outline bg-card py-1 shadow-raised"
        >
          <button
            type="button"
            role="option"
            aria-selected={selectedYear === null}
            onClick={() => choose(null)}
            className="flex h-10 w-full cursor-pointer items-center px-4.75 text-left text-card-title font-semibold hover:bg-surface"
          >
            All years
          </button>
          {years.map((year) => (
            <button
              key={year}
              type="button"
              role="option"
              aria-selected={selectedYear === year}
              onClick={() => choose(year)}
              className="flex h-10 w-full cursor-pointer items-center px-4.75 text-left text-card-title font-semibold hover:bg-surface"
            >
              {year}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

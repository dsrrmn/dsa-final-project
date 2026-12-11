import { useEffect, useRef, useState } from 'react';
import chevronIcon from '../../../../../assets/admin/queue/relief/chevron-down.svg';
import filterIcon from '../../../../../assets/admin/queue/relief/filter.svg';
import { releasedLabel, type BatchSummaryDto } from '../../../../../services/adminQueue';

interface BatchFilterProps {
  batches: readonly BatchSummaryDto[];
  /** null = All Batches (the live queue). */
  selected: number | null;
  onSelect: (batch: number | null) => void;
}

/** "All Batches" filter button (Figma 2300:5564) and its menu (2300:5593 / 5595 / 5602). */
export function BatchFilter({ batches, selected, onSelect }: BatchFilterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (batch: number | null) => {
    setOpen(false);
    onSelect(batch);
  };
  const options: { value: number | null; label: string; hint?: string }[] = [
    { value: null, label: 'All Batches' },
    ...[...batches]
      .sort((a, b) => a.batchNumber - b.batchNumber)
      .map((b) => ({ value: b.batchNumber, label: `Batch ${b.batchNumber}`, hint: releasedLabel(b.openedAt) ?? 'Not released yet' })),
  ];
  const current = options.find((o) => o.value === selected)?.label ?? 'All Batches';

  return (
    <div ref={ref} className="relative z-20">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-11.25 w-45 cursor-pointer items-center gap-3 rounded-[11px] border bg-card pr-4 pl-4.25 font-body text-body font-bold text-black transition-colors ${
          open ? 'border-rq-menu-active' : 'border-navy hover:border-rq-menu-active'
        }`}
      >
        <img src={filterIcon} alt="" width={15} height={14.5} />
        <span className="grow text-center">{current}</span>
        <img src={chevronIcon} alt="" width={14} height={8} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Batch" className="absolute top-full right-0 mt-1 max-h-72 w-45 overflow-y-auto border border-black bg-white">
          {options.map((option) => {
            const active = option.value === selected;
            return (
              <li key={option.label} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => choose(option.value)}
                  title={option.hint}
                  className={`flex h-10 w-full cursor-pointer items-center justify-center font-body text-body ${
                    active ? 'bg-rq-menu-active text-white' : 'text-black hover:bg-rq-menu-active hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

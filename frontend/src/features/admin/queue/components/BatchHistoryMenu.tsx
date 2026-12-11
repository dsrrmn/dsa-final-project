import { useEffect, useRef, useState } from 'react';
import filterIcon from '../../../../assets/admin/queue/filter.svg';
import { batchLabel, releasedLabel, type BatchSummaryDto } from '../../../../services/adminQueue';

interface BatchHistoryMenuProps {
  batches: readonly BatchSummaryDto[];
  /** null = live queue. */
  selected: number | null;
  onSelect: (batch: number | null) => void;
}

/**
 * The filter icon at the top right of the request table: a dropdown of past releases
 * ("Batch 02 — Dec. 8, 2026 · 7:40 PM"). Picking one shows that batch's records in the table.
 */
export function BatchHistoryMenu({ batches, selected, onSelect }: BatchHistoryMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  const choose = (batch: number | null) => {
    setOpen(false);
    onSelect(batch);
  };

  const item = (active: boolean) =>
    `flex w-full cursor-pointer flex-col items-start border-b border-aq-unclaimed px-4 py-2.5 text-left last:border-b-0 hover:bg-aq-menu-hover ${
      active ? 'bg-aq-tab' : ''
    }`;

  return (
    <div ref={ref} className="relative z-30 ml-1.5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Release history"
        aria-haspopup="menu"
        aria-expanded={open}
        title="Release history"
        className={`relative flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-tile hover:bg-surface ${
          open || selected != null ? 'bg-aq-tab' : ''
        }`}
      >
        <img src={filterIcon} alt="" className="size-5.75" />
        {selected != null && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-aq-tab-active" />}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Release history"
          className="absolute top-10.5 right-0 flex max-h-96 w-96 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto rounded-md border border-black bg-white font-display text-black shadow-raised"
        >
          <p className="border-b border-aq-unclaimed px-4 pt-3 pb-2 text-subtitle font-bold text-black/60">RELEASE HISTORY</p>
          <button type="button" role="menuitemradio" aria-checked={selected == null} onClick={() => choose(null)} className={item(selected == null)}>
            <span className="text-card-title font-bold">Current queue</span>
            <span className="text-subtitle text-black/60">Everyone still on the list, all batches</span>
          </button>
          {batches.map((batch) => {
            const released = releasedLabel(batch.openedAt);
            const state = batch.active ? 'Open now' : batch.openedAt ? 'Closed' : 'Not released yet';
            return (
              <button
                key={batch.batchNumber}
                type="button"
                role="menuitemradio"
                aria-checked={selected === batch.batchNumber}
                onClick={() => choose(batch.batchNumber)}
                className={item(selected === batch.batchNumber)}
              >
                <span className="text-card-title font-bold">
                  {batchLabel(batch.batchNumber)}
                  {released ? ` — ${released}` : ''}
                </span>
                <span className="text-subtitle text-black/60">
                  {state} · {batch.registered} {batch.registered === 1 ? 'household' : 'households'}
                </span>
              </button>
            );
          })}
          {batches.length === 0 && <p className="px-4 py-3 text-body text-black/60">No releases yet.</p>}
        </div>
      )}
    </div>
  );
}

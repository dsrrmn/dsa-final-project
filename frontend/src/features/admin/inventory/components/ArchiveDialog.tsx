import { useState } from 'react';
import { describeApiError } from '../../../../services/api';
import deletedItemIcon from '../../../../assets/admin/inventory/deleted-item.svg';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import type { ArchivedEntry } from '../../../../services/inventoryArchive';

interface ArchiveDialogProps<T> {
  /** Popup title, e.g. "Item Archive". */
  title: string;
  /** Plural noun for the count line, e.g. ["item", "items"]. */
  noun: readonly [string, string];
  entries: ArchivedEntry<T>[];
  /** True while the archive is still loading (shows "Loading..." in place of "Nothing archived yet"). */
  loading?: boolean;
  /** Set when the archive could not be loaded. */
  loadError?: string | null;
  onRecover: (entry: ArchivedEntry<T>) => Promise<void>;
  onClose: () => void;
}

const TITLE_ID = 'archive-dialog-title';

/**
 * Layout of the Item Archive and Bundle Archive popups: header, the archived records with Recover, and Done.
 * Each archive passes its own title, records and recover action.
 */
export function ArchiveDialog<T>({ title, noun, entries, loading = false, loadError = null, onRecover, onClose }: ArchiveDialogProps<T>) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recover = async (entry: ArchivedEntry<T>) => {
    setBusyId(entry.id);
    setError(null);
    try {
      await onRecover(entry);
    } catch (err) {
      setError(describeApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex w-177.5 max-w-[calc(100vw-1rem)] flex-col gap-6 rounded-dialog bg-white px-5 py-6 sm:px-9 sm:py-8 shadow-[0_16px_48px_0_rgb(5_26_48/0.18)]">
        <ExitTab onExit={onClose} className="absolute top-12.75 left-full max-sm:hidden" />
        <header className="flex flex-col gap-1">
          <p className="text-eyebrow text-archive-muted">INVENTORY RECORDS</p>
          <h2 id={TITLE_ID} className="font-heading text-display text-navy">
            {title}
          </h2>
          <p className="text-body text-archive-muted">Recover an archived {noun[0]} to return it to your inventory.</p>
        </header>

        <section className="flex flex-col gap-2.5" aria-labelledby={`${TITLE_ID}-list`}>
          <div className="flex items-center justify-between">
            <h3 id={`${TITLE_ID}-list`} className="text-body font-semibold text-navy">
              Archived {noun[1]}
            </h3>
            <p className="text-subtitle text-archive-muted">
              {loading ? '' : `${entries.length} ${entries.length === 1 ? noun[0] : noun[1]}`}
            </p>
          </div>
          {(error ?? loadError) && (
            <p role="alert" className="rounded-info border border-red-300 bg-red-50 px-3 py-2 text-subtitle font-medium text-red-700">
              {error ?? loadError}
            </p>
          )}
          {loading ? (
            <p className="rounded-panel border border-archive-row-border bg-field-fill p-4 text-subtitle text-archive-muted">
              Loading archived {noun[1]}...
            </p>
          ) : entries.length === 0 ? (
            <p className="rounded-panel border border-archive-row-border bg-field-fill p-4 text-subtitle text-archive-muted">
              Nothing archived yet. Archived {noun[1]} show up here.
            </p>
          ) : (
            <ul className="flex max-h-80 flex-col gap-2.5 overflow-y-auto">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center gap-3.5 rounded-panel border border-archive-row-border bg-field-fill p-4"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-archive-icon-bg">
                    <img src={deletedItemIcon} alt="" className="size-5.25" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="truncate text-body font-semibold text-navy">{entry.name}</p>
                    <p className="text-subtitle text-archive-muted">Time archived: {entry.deletedAt}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => void recover(entry)}
                    className="min-w-25 cursor-pointer rounded-card border border-archive-button-border bg-white px-4.5 py-2.75 type-button font-semibold text-navy hover:bg-field-fill disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyId === entry.id ? 'Recovering...' : 'Recover'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-w-26 cursor-pointer rounded-card bg-navy px-4.5 py-2.75 type-button font-semibold text-white hover:brightness-125"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}

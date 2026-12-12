import { useCallback, useEffect, useState } from 'react';
import { describeApiError } from '../../../../services/api';
import type { BackendInventoryItem } from '../../../../services/inventoryApi';
import { listArchivedItems, recoverItem, type ArchivedEntry } from '../../../../services/inventoryArchive';
import { ArchiveDialog } from './ArchiveDialog';

interface ItemArchiveModalProps {
  onClose: () => void;
  /** Reload the Items list after a recover. */
  onRecovered: () => void;
}

/** Item Archive popup (Figma 2370:6072): items archived on the server, each with Recover. */
export function ItemArchiveModal({ onClose, onRecovered }: ItemArchiveModalProps) {
  const [entries, setEntries] = useState<ArchivedEntry<BackendInventoryItem>[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setEntries(await listArchivedItems());
      setLoadError(null);
    } catch (err) {
      setLoadError(describeApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ArchiveDialog
      title="Item Archive"
      noun={['item', 'items']}
      entries={entries}
      loading={loading}
      loadError={loadError}
      onClose={onClose}
      onRecover={async (entry) => {
        await recoverItem(entry);
        await load();
        onRecovered();
      }}
    />
  );
}

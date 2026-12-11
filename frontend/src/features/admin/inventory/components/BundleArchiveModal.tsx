import { useCallback, useEffect, useState } from 'react';
import { describeApiError } from '../../../../services/api';
import { listArchivedBundles, recoverBundle, type ArchivedBundle, type ArchivedEntry } from '../../../../services/inventoryArchive';
import { ArchiveDialog } from './ArchiveDialog';

interface BundleArchiveModalProps {
  onClose: () => void;
  /** Reload the Bundles list after a recover. */
  onRecovered: () => void;
}

/** Bundle Archive popup (Figma 2370:6099): bundles archived on the server, each with Recover. */
export function BundleArchiveModal({ onClose, onRecovered }: BundleArchiveModalProps) {
  const [entries, setEntries] = useState<ArchivedEntry<ArchivedBundle>[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setEntries(await listArchivedBundles());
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
      title="Bundle Archive"
      noun={['bundle', 'bundles']}
      entries={entries}
      loading={loading}
      loadError={loadError}
      onClose={onClose}
      onRecover={async (entry) => {
        await recoverBundle(entry);
        await load();
        onRecovered();
      }}
    />
  );
}

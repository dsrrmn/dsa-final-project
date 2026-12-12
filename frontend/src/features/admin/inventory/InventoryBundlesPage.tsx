import { useCallback, useEffect, useState } from 'react';
import { describeApiError } from '../../../services/api';
import { fetchBundles, restoreBundle, toUiBundle } from '../../../services/inventoryApi';
import { archiveBundle } from '../../../services/inventoryArchive';
import { AddBundleModal } from './components/AddBundleModal';
import { BundleArchiveModal } from './components/BundleArchiveModal';
import { BundleCard } from './components/BundleCard';
import { ReadyBundlesHero } from './components/ReadyBundlesHero';
import { ViewBundleModal } from './components/ViewBundleModal';
import { useToast } from './toast/toastContext';
import { BundlesHeader } from './components/BundlesHeader';

type LoadedBundle = ReturnType<typeof toUiBundle>;

/** Inventory - Bundles tab (Figma 2370:6465): assembled bundles ready for deployment, with Add, View, Edit, Archive. */
export function InventoryBundlesPage() {
  const [bundles, setBundles] = useState<LoadedBundle[]>([]);
  const [formBundle, setFormBundle] = useState<'add' | LoadedBundle | null>(null);
  const [viewingBundle, setViewingBundle] = useState<LoadedBundle | null>(null);
  const [archivingId, setArchivingId] = useState<number | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadBundles = useCallback(async () => {
    try {
      const raw = await fetchBundles();
      setBundles(raw.map(toUiBundle));
      setError(null);
    } catch (err) {
      setError(describeApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBundles();
  }, [loadBundles]);

  const totalReady = bundles.reduce((sum, b) => sum + b.count, 0);

  const handleArchive = async (bundle: LoadedBundle) => {
    setArchivingId(bundle.backendId);
    try {
      await archiveBundle(bundle);
      setViewingBundle(null);
      toast(`${bundle.name} archived; ready bundles went back to stock`, {
        action: {
          label: 'Undo',
          onClick: async () => {
            await restoreBundle(bundle.backendId);
            await loadBundles();
          },
        },
      });
      await loadBundles();
    } catch (err) {
      setError(describeApiError(err));
    } finally {
      setArchivingId(null);
    }
  };

  return (
    <>
      <BundlesHeader />
      <div className="flex flex-col page-canvas">
        <ReadyBundlesHero total={totalReady} onAdd={() => setFormBundle('add')} onArchive={() => setArchiveOpen(true)} />
        {error && (
          <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
            {error}
          </div>
        )}
        {loading ? (
          <p role="status" className="mt-6 text-subtitle font-medium text-legend-ink/60">
            Loading bundles...
          </p>
        ) : bundles.length === 0 ? (
          <p className="mt-6 text-subtitle font-medium text-legend-ink/60">
            No bundles available yet. Click &ldquo;Add&rdquo; to assemble relief bundles.
          </p>
        ) : (
          <ul aria-label="Available bundles" className="mt-6 flex flex-col gap-5 px-1">
            {bundles.map((bundle) => (
              <li key={bundle.id}>
                <BundleCard bundle={bundle} onView={() => setViewingBundle(bundle)} />
              </li>
            ))}
          </ul>
        )}
        {viewingBundle && (
          <ViewBundleModal
            bundle={viewingBundle}
            archiving={archivingId === viewingBundle.backendId}
            onClose={() => setViewingBundle(null)}
            onEdit={() => {
              const target = viewingBundle;
              setViewingBundle(null);
              setFormBundle(target);
            }}
            onArchive={() => void handleArchive(viewingBundle)}
          />
        )}
        {formBundle && (
          <AddBundleModal
            bundle={formBundle === 'add' ? undefined : formBundle}
            onClose={() => setFormBundle(null)}
            onSaved={() => void loadBundles()}
          />
        )}
        {archiveOpen && (
          <BundleArchiveModal onClose={() => setArchiveOpen(false)} onRecovered={() => void loadBundles()} />
        )}
      </div>
    </>
  );
}

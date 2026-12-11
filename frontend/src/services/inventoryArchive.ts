import { apiFetch } from './api';
import {
  deleteBundle,
  deleteInventoryItem,
  fetchArchivedItems,
  formatRecordTime,
  restoreBundle,
  restoreInventoryItem,
  type BackendInventoryItem,
} from './inventoryApi';

/**
 * Item Archive and Bundle Archive (Figma 2370:6072, 2370:6099).
 * Items are archived on the server: the row keeps its stock and history, stops counting toward stock,
 * and Recover restores it. Bundles are archived on the server too: their recipe is kept and Recover brings it back.
 */

export interface ArchivedEntry<T> {
  /** Local id of the archive entry. */
  id: string;
  name: string;
  /** "12:32am, 11/21/26". */
  deletedAt: string;
  record: T;
}


/* ---------- Items ---------- */

/** Archived items from the server, most recently archived first. */
export async function listArchivedItems(): Promise<ArchivedEntry<BackendInventoryItem>[]> {
  const items = await fetchArchivedItems();
  return items
    .map((item) => ({
      id: String(item.id),
      name: item.displayName ?? item.name,
      deletedAt: formatRecordTime(item.deletedAt),
      record: item,
    }))
    .sort((a, b) => (b.record.deletedAt ?? '').localeCompare(a.record.deletedAt ?? ''));
}

/** Archives an item on the server; it keeps its stock and history. */
export async function archiveItem(id: number): Promise<void> {
  await deleteInventoryItem(id);
}

/** Restores an archived item with its stock. */
export async function recoverItem(entry: ArchivedEntry<BackendInventoryItem>): Promise<void> {
  await restoreInventoryItem(entry.record.id);
}

/* ---------- Bundles ---------- */

/** An archived bundle as the server lists it (its recipe stays on the server for Recover). */
export interface ArchivedBundle {
  id: number;
  bundleCode: string;
  name: string;
  description: string | null;
  archivedAt: string;
  itemCount: number;
}

/** Archived bundles from the server, most recently archived first (same for every admin and browser). */
export async function listArchivedBundles(): Promise<ArchivedEntry<ArchivedBundle>[]> {
  const bundles = await apiFetch<ArchivedBundle[]>('/v1/inventory/bundles/archived');
  return bundles.map((bundle) => ({
    id: String(bundle.id),
    name: bundle.name,
    deletedAt: formatRecordTime(bundle.archivedAt),
    record: bundle,
  }));
}

/** Archives a bundle on the server: ready kits go back to stock, and the recipe is kept for Recover. */
export async function archiveBundle(bundle: { backendId: number }): Promise<void> {
  await deleteBundle(bundle.backendId);
}

/** Recovers an archived bundle with its recipe. Ready kits are not restored; assemble them again. */
export async function recoverBundle(entry: ArchivedEntry<ArchivedBundle>): Promise<void> {
  await restoreBundle(entry.record.id);
}

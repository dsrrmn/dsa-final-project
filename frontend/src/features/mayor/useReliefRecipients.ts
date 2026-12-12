import { useEffect, useState } from 'react';
import type { HouseholdRequest } from '../../data/admin/queue';
import { fetchAdminRequests, toHouseholdRequest } from '../../services/adminQueue';

export type RecipientFilter = 'all' | 'claimed' | 'unclaimed';

export interface ReliefRecipients {
  rows: readonly HouseholdRequest[];
  loading: boolean;
  error: string | null;
}

/**
 * Households on the relief distribution list (GET /admin/relief-queue/requests, open to ADMIN and MAYOR):
 * who is getting a bundle, which bundle, the distribution date and whether they have claimed it.
 */
export function useReliefRecipients(): ReliefRecipients {
  const [state, setState] = useState<ReliefRecipients>({ rows: [], loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminRequests(controller.signal)
      .then((dtos) => setState({ rows: dtos.map(toHouseholdRequest), loading: false, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ rows: [], loading: false, error: err instanceof Error ? err.message : 'Unable to load the relief list' });
      });
    return () => controller.abort();
  }, []);

  return state;
}

export const matchesRecipientFilter = (row: HouseholdRequest, filter: RecipientFilter) =>
  filter === 'all' || row.status === filter;

/** The bundle name the household gets, or a note when the batch has none yet. */
export function bundleLabel(row: HouseholdRequest): string {
  return row.packageName?.trim() || 'Bundle not set';
}

export const batchText = (row: HouseholdRequest) => (row.batchNumber ? `Batch ${String(row.batchNumber).padStart(2, '0')}` : '—');

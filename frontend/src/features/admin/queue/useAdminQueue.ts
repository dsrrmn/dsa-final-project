import { ApiError } from '../../../services/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HouseholdRequest } from '../../../data/admin/queue';
import {
  fetchAdminOverview,
  fetchAdminRequests,
  fetchBatchHistory,
  markRequestClaimed,
  toHouseholdRequest,
  type AdminOverviewDto,
  type BatchSummaryDto,
} from '../../../services/adminQueue';

const REFRESH_MS = 15_000;

type AdminLoadState = 'loading' | 'ready' | 'error';

/**
 * Live data for the Admin Queue page: the overview (batch, serving / next, totals), the batch history,
 * and the request table. The table shows the live queue, or one past batch when `viewBatch` is set.
 * Refreshes every 15 s and after Mark as Claimed.
 */
export function useAdminQueue() {
  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [batches, setBatches] = useState<readonly BatchSummaryDto[]>([]);
  const [requests, setRequests] = useState<readonly HouseholdRequest[]>([]);
  const [state, setState] = useState<AdminLoadState>('loading');
  const [claimError, setClaimError] = useState<string | null>(null);
  /** null = live queue; a number = history of that batch. */
  const [viewBatch, setViewBatchState] = useState<number | null>(null);
  const viewBatchRef = useRef<number | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const reload = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    Promise.all([
      fetchAdminOverview(controller.signal),
      fetchAdminRequests(controller.signal, viewBatchRef.current),
      fetchBatchHistory(controller.signal),
    ])
      .then(([nextOverview, rows, history]) => {
        setOverview(nextOverview);
        setRequests(rows.map(toHouseholdRequest));
        setBatches(history);
        setState('ready');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState((current) => (current === 'ready' ? 'ready' : 'error'));
      });
  }, []);

  useEffect(() => {
    reload();
    const timer = window.setInterval(reload, REFRESH_MS);
    return () => {
      window.clearInterval(timer);
      controllerRef.current?.abort();
    };
  }, [reload]);

  /** Shows one batch's history in the table, or the live queue again with null. */
  const setViewBatch = useCallback(
    (batch: number | null) => {
      viewBatchRef.current = batch;
      setViewBatchState(batch);
      setRequests([]);
      setState('loading');
      reload();
    },
    [reload],
  );

  /** Marks a request as claimed on the server, shows it right away, then reloads the real numbers. */
  const markClaimed = useCallback(
    async (id: number) => {
      setClaimError(null);
      setRequests((current) => current.map((r) => (r.id === id ? { ...r, status: 'claimed', queueNo: '—' } : r)));
      try {
        await markRequestClaimed(id);
      } catch (error) {
        // 409 from the server explains why (no bundle chosen for the batch, or no ready bundles left).
        const message = error instanceof ApiError ? (error.body as { message?: string } | null)?.message : undefined;
        setClaimError(message ?? 'Could not mark the request as claimed. Please try again.');
      } finally {
        reload();
      }
    },
    [reload],
  );

  return { overview, batches, requests, state, reload, markClaimed, claimError, viewBatch, setViewBatch };
}

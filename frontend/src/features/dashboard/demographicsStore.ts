import { useEffect, useSyncExternalStore } from 'react';
import {
  SAMPLE_DEMOGRAPHICS,
  buildDemographicsData,
  formatAsOf,
  type DemographicsData,
} from '../../data/demographics';
import { fetchDemographicSummary } from '../../services/demographics';

/**
 * - loading: first request in flight (sample numbers shown meanwhile).
 * - live: numbers come from the backend.
 * - sample: the backend couldn't be reached, so the sample numbers stay up.
 */
type DemographicsSource = 'loading' | 'live' | 'sample';

interface DemographicsState {
  data: DemographicsData;
  source: DemographicsSource;
  /** Number of purok records behind the live numbers. */
  purokCount: number;
}

/**
 * One shared copy of the barangay totals, so the dashboard cards, the chart and the admin
 * editor all show the same numbers and update together after an add or edit.
 */
let state: DemographicsState = { data: SAMPLE_DEMOGRAPHICS, source: 'loading', purokCount: 0 };
let inFlight: Promise<void> | null = null;
let loadedOnce = false;
const listeners = new Set<() => void>();

/** While only sample numbers are shown, try the backend again: 3 s, then 6 s, … up to every 30 s. */
const RETRY_FIRST_MS = 3_000;
const RETRY_MAX_MS = 30_000;
let retryDelay = RETRY_FIRST_MS;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

function setState(next: DemographicsState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function scheduleRetry() {
  if (retryTimer !== null) return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void refreshDemographics();
  }, retryDelay);
  retryDelay = Math.min(retryDelay * 2, RETRY_MAX_MS);
}

/** Fetches the totals again. Call after editing a record. */
export function refreshDemographics(): Promise<void> {
  inFlight ??= fetchDemographicSummary()
    .then((summary) => {
      retryDelay = RETRY_FIRST_MS;
      setState({
        data: buildDemographicsData(summary, formatAsOf(summary.asOf)),
        source: 'live',
        purokCount: summary.purokCount,
      });
    })
    .catch(() => {
      // Keep the last live numbers if we had them. Otherwise show the sample and keep trying,
      // so the real numbers appear by themselves once the backend is up (no page refresh needed).
      if (state.source !== 'live') {
        setState({ ...state, source: 'sample' });
        scheduleRetry();
      }
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => state;

export function useDemographics(): DemographicsState {
  useEffect(() => {
    if (!loadedOnce) {
      loadedOnce = true;
      void refreshDemographics();
    }
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot);
}

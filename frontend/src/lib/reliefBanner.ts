import { useSyncExternalStore } from 'react';
import { activateBatch, deactivateBatch } from '../services/adminQueue';
import { fetchRegistrationStatus, type RegistrationStatus } from '../services/reliefRequests';

/**
 * The admin's "Activate Relief Goods Banner" switch, now kept on the server (the current relief batch).
 * On = registration is open for the current batch; off = closed. Every page and every computer
 * follows the same switch. The status is fetched once, refreshed every 15 s while something
 * is listening, and right after the admin flips the switch.
 */
const REFRESH_MS = 15_000;

let status: RegistrationStatus | null = null;
const listeners = new Set<() => void>();
let timer: number | undefined;
let inFlight: Promise<void> | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

/** Fetches the latest status from the server (requests made at the same time share one call). */
export function refreshReliefStatus(): Promise<void> {
  if (!inFlight) {
    inFlight = fetchRegistrationStatus()
      .then((next) => {
        status = next;
        emit();
      })
      .catch(() => {
        // Keep the last known status if the server can't be reached.
      })
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (listeners.size === 1) {
    void refreshReliefStatus();
    timer = window.setInterval(() => void refreshReliefStatus(), REFRESH_MS);
  }
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) window.clearInterval(timer);
  };
}

/** Full registration status (batch number, capacity, how many registered), or null until loaded. */
export function useReliefStatus(): RegistrationStatus | null {
  return useSyncExternalStore(subscribe, () => status, () => null);
}

/**
 * Admin switch. On opens registration (a new batch after a closed one); off closes it and
 * clears claimed records from the admin list. Throws if the server refuses.
 */
export async function setReliefBannerActive(active: boolean): Promise<void> {
  if (active) await activateBatch();
  else await deactivateBatch();
  await refreshReliefStatus();
}

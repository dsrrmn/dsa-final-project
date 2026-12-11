/**
 * Keeps a localStorage entry in step with the server, so admin edits reach every device.
 * localStorage stays as the offline copy the page reads from.
 */
import { apiFetch, describeApiError } from '../services/api';

const REFRESH_MS = 15_000;

interface SharedDocument {
  saved: boolean;
  value?: unknown;
}

export function sharedStore(key: string, changeEvent: string) {
  let pending = 0;
  let version = 0;
  let queue = Promise.resolve();
  let watchers = 0;
  let timer: number | undefined;

  const pull = async () => {
    const startedAt = version;
    try {
      const document = await apiFetch<SharedDocument>(`/shared/${key}`);
      // A save made while this was loading is newer than what came back.
      if (!document.saved || pending > 0 || version !== startedAt) return;
      const raw = document.value === null ? null : JSON.stringify(document.value);
      if (localStorage.getItem(key) === raw) return;
      if (raw === null) localStorage.removeItem(key);
      else localStorage.setItem(key, raw);
      window.dispatchEvent(new Event(changeEvent));
    } catch {
      // Offline or server down: keep showing the saved copy.
    }
  };

  return {
    /** Sends the whole document; null resets it to the built-in defaults. */
    push(value: unknown) {
      version += 1;
      pending += 1;
      queue = queue.then(async () => {
        try {
          await apiFetch(`/shared/${key}`, { method: 'PUT', body: JSON.stringify(value) });
          pending -= 1;
        } catch (error) {
          pending -= 1;
          window.alert(`This change was not saved for residents. ${describeApiError(error)}`);
          void pull();
        }
      });
    },
    /** Refreshes now and every few seconds while any component is showing the data. */
    watch() {
      if (watchers++ === 0) {
        void pull();
        timer = window.setInterval(() => void pull(), REFRESH_MS);
      }
      return () => {
        if (--watchers === 0) window.clearInterval(timer);
      };
    },
  };
}

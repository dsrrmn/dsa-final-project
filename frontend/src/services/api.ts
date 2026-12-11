import type {
  IncidentMetadataDto,
  IncidentResponseDto,
  IncidentSummaryDto,
} from '../features/incident-report/types';

// Relative by default: the Vite dev server proxies /api to the backend (so phones on the same Wi-Fi
// work too), and the Docker image serves the frontend from the backend itself. Set VITE_API_BASE_URL
// to call a backend elsewhere, e.g. http://localhost:8080/api.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const AUTH_TOKEN_KEY = 'drrm:auth-token';

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null, persist = true): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    if (token) {
      (persist ? window.localStorage : window.sessionStorage).setItem(AUTH_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export interface CreateIncidentPayload {
  category: string;
  priority: string;
  description: string;
  visibleHazards?: string;
  estimatedAffectedPeople?: number;
  reporterName: string;
  reporterFirstName?: string;
  reporterMiddleName?: string;
  reporterLastName?: string;
  reporterSuffix?: string;
  reporterAffiliation?: string;
  reporterContact: string;
  keepConfidential: boolean;
  latitude?: number;
  longitude?: number;
  gpsAccuracyMeters?: number;
  purok?: string;
  streetLandmark?: string;
  locationText: string;
  observedAt?: string;
  authoritiesNotified: boolean;
  authoritiesNotifiedDetail?: string;
  hazardTags?: string[];
  /** Specific incident under the category, e.g. "Trapped Individuals" or the reporter's custom issue. */
  subCategory?: string;
  customIssue?: string;
  linkWeather?: boolean;
}

export interface UpdateIncidentStatusPayload {
  status?: string;
  assignedResponseUnit?: string;
  assignedOfficerName?: string;
  dispatchUpdate?: string;
  adminNotes?: string;
  note?: string;
  actor?: string;
  linkWeather?: boolean;
}

export interface FollowUpPayload {
  message: string;
  reporterName?: string;
  visibleHazards?: string;
  estimatedAffectedPeople?: number;
}

/** Full URL for a backend path, e.g. apiUrl('/admin/x') -> http://localhost:8080/api/admin/x (for <img src>, links). */
export function apiUrl(path: string): string {
  return `${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Error from apiFetch that keeps the HTTP status, so callers can tell 404 from other failures. */
export class ApiError extends Error {
  readonly status: number;
  /** Parsed JSON error body from the backend, when it sent one (e.g. { message, errors }). */
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

/**
 * Generic fetch wrapper configured with base API URL and standard headers.
 */
export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const normalizedBase = BASE_URL.replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.replace(/^\/+/, '');
  const url = `${normalizedBase}/${normalizedEndpoint}`;

  const headers = new Headers(options.headers);
  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    let message = errorText || url;
    let body: unknown;
    try {
      body = errorText ? JSON.parse(errorText) : undefined;
      const parsed = body as { message?: string; error?: string } | undefined;
      if (parsed?.message) {
        message = parsed.message;
      } else if (parsed?.error) {
        message = parsed.error;
      }
    } catch {
      body = undefined; // keep the raw text as the message when it isn't JSON
    }
    throw new ApiError(response.status, message, body);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

/**
 * Turns an apiFetch error into the server's own message where it sent one
 * (Spring's error JSON carries it in "message"), else a plain fallback.
 */
export function describeApiError(error: unknown): string {
  if (!(error instanceof Error)) return 'Something went wrong. Please try again.';
  if (error.message.includes('Failed to fetch')) return 'Could not reach the server. Is the backend running?';
  const start = error.message.indexOf('{');
  if (start >= 0) {
    try {
      const parsed = JSON.parse(error.message.slice(start)) as { message?: string };
      if (parsed.message) return parsed.message;
    } catch {
      // Not JSON: fall through to the raw message.
    }
  }
  return error.message;
}

export function buildApiAssetUrl(path: string): string {
  const root = BASE_URL.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  return path.startsWith('http') ? path : `${root}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Fetches a Bearer-protected asset (such as an admin ID photo/PDF) and returns a revocable object URL. */
export async function fetchProtectedAssetBlobUrl(url: string, signal?: AbortSignal): Promise<string> {
  const headers = new Headers();
  const token = getAuthToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(url, { headers, signal });
  if (!response.ok) {
    throw new ApiError(response.status, `Failed to load asset (${response.status})`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

const INCIDENTS_CHANGED_EVENT = 'drrm:incidents-changed';
const INCIDENTS_CHANNEL_NAME = 'drrm-incidents-sync';

/** Notify listeners in the current tab and other open browser tabs that incident data changed. */
export function notifyIncidentsChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(INCIDENTS_CHANGED_EVENT));
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(INCIDENTS_CHANNEL_NAME);
    channel.postMessage({ type: 'changed', at: Date.now() });
    channel.close();
  }
}

/** Subscribe to incident data changes (same-tab mutations, cross-tab broadcasts, and window focus). */
export function subscribeToIncidentChanges(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleLocal = () => onChange();
  const handleFocus = () => onChange();
  window.addEventListener(INCIDENTS_CHANGED_EVENT, handleLocal);
  window.addEventListener('focus', handleFocus);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(INCIDENTS_CHANNEL_NAME);
    channel.onmessage = () => onChange();
  }

  return () => {
    window.removeEventListener(INCIDENTS_CHANGED_EVENT, handleLocal);
    window.removeEventListener('focus', handleFocus);
    channel?.close();
  };
}

export async function createIncident(payload: CreateIncidentPayload, files: File[] = []): Promise<IncidentResponseDto> {
  const created = await apiFetch<IncidentResponseDto>('/incidents', {
    method: 'POST',
    body: files.length === 0 ? JSON.stringify(payload) : (() => {
      const formData = new FormData();
      formData.append('report', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      for (const file of files) {
        formData.append('files', file);
      }
      return formData;
    })(),
  });
  notifyIncidentsChanged();
  return created;
}

export async function listIncidents(params: {
  scope?: 'ACTIVE' | 'RESOLVED' | 'ALL';
  status?: string;
  category?: string;
  priority?: string;
  q?: string;
  view?: 'public' | 'admin';
} = {}): Promise<IncidentResponseDto[]> {
  const search = new URLSearchParams();
  if (params.scope) search.set('scope', params.scope);
  if (params.status) search.set('status', params.status);
  if (params.category) search.set('category', params.category);
  if (params.priority) search.set('priority', params.priority);
  if (params.q) search.set('q', params.q);
  if (params.view) search.set('view', params.view);
  const qs = search.toString();
  return apiFetch<IncidentResponseDto[]>(`/incidents${qs ? `?${qs}` : ''}`);
}

export async function getTriageQueue(): Promise<IncidentResponseDto[]> {
  return apiFetch<IncidentResponseDto[]>('/incidents/triage');
}

export async function getIncidentSummary(): Promise<IncidentSummaryDto> {
  return apiFetch<IncidentSummaryDto>('/incidents/summary');
}

export async function getIncidentMetadata(): Promise<IncidentMetadataDto> {
  return apiFetch<IncidentMetadataDto>('/incidents/metadata');
}

export async function getIncidentByIdentifier(
  identifier: string,
  view: 'public' | 'admin' = 'public',
): Promise<IncidentResponseDto> {
  return apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}?view=${view}`);
}

export async function addIncidentFollowUp(identifier: string, payload: FollowUpPayload): Promise<IncidentResponseDto> {
  const updated = await apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}/follow-up`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  notifyIncidentsChanged();
  return updated;
}

export async function uploadIncidentEvidence(identifier: string, files: File[]): Promise<IncidentResponseDto> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  const updated = await apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}/evidence`, {
    method: 'POST',
    body: formData,
  });
  notifyIncidentsChanged();
  return updated;
}

export async function updateIncidentStatus(
  identifier: string | number,
  payload: UpdateIncidentStatusPayload,
): Promise<IncidentResponseDto> {
  const updated = await apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(String(identifier))}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  notifyIncidentsChanged();
  return updated;
}

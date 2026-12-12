import { ApiError, apiFetch } from './api';

/* ------------------------------------------------------------------ */
/* Submit a relief request (Request Relief Goods / Queue Number form)  */
/* ------------------------------------------------------------------ */

/** Backend form field for each vulnerability's ID upload. */
const VULNERABILITY_FILE_FIELD = {
  pwd: 'pwdId',
  senior: 'seniorCitizenId',
  'single-parent': 'singleParentId',
  pregnant: 'pregnancyRecord',
} as const;

/** Backend flag for each vulnerability checkbox. */
const VULNERABILITY_FLAG = {
  pwd: 'pwd',
  senior: 'seniorCitizen',
  'single-parent': 'singleParent',
  pregnant: 'pregnantOrLactating',
} as const;

export type VulnerabilityKey = keyof typeof VULNERABILITY_FLAG;

export interface ReliefRequestForm {
  firstName: string;
  /** One letter, optional. */
  middleInitial: string;
  lastName: string;
  age: string;
  contactNumber: string;
  householdSize: string;
  vulnerabilities: ReadonlySet<VulnerabilityKey>;
  validId: File | null;
  /** ID file for each ticked vulnerability. */
  vulnerabilityFiles: Partial<Record<VulnerabilityKey, File>>;
}

/** What POST /api/relief-requests returns after saving. */
export interface SubmitResult {
  referenceNumber: string;
  queueNumber: number;
  /** LOW, MEDIUM or HIGH (from the number of vulnerabilities). */
  priorityLevel: string;
}

/** Thrown when the backend rejects the form; `fieldErrors` uses the backend field names. */
export class SubmitError extends Error {
  readonly fieldErrors: Record<string, string>;
  /** REGISTRATION_CLOSED, BATCH_FULL or NO_DISTRIBUTION when the batch can't take requests. */
  readonly code?: string;

  constructor(message: string, fieldErrors: Record<string, string> = {}, code?: string) {
    super(message);
    this.name = 'SubmitError';
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

export async function submitReliefRequest(form: ReliefRequestForm): Promise<SubmitResult> {
  const data = new FormData();
  data.append('firstName', form.firstName.trim());
  data.append('middleInitial', form.middleInitial.trim());
  data.append('lastName', form.lastName.trim());
  data.append('age', form.age.trim());
  data.append('contactNumber', form.contactNumber.trim());
  data.append('householdSize', form.householdSize.trim());
  for (const key of Object.keys(VULNERABILITY_FLAG) as VulnerabilityKey[]) {
    const ticked = form.vulnerabilities.has(key);
    data.append(VULNERABILITY_FLAG[key], String(ticked));
    const file = form.vulnerabilityFiles[key];
    if (ticked && file) data.append(VULNERABILITY_FILE_FIELD[key], file);
  }
  if (form.validId) data.append('validId', form.validId);

  try {
    return await apiFetch<SubmitResult>('/relief-requests', { method: 'POST', body: data });
  } catch (error) {
    if (error instanceof ApiError) {
      const body = (error.body ?? {}) as { message?: string; errors?: Record<string, string>; code?: string };
      throw new SubmitError(
        body.message ?? 'Your request could not be submitted. Please try again.',
        body.errors ?? {},
        body.code,
      );
    }
    throw new SubmitError("Couldn't reach the server. Check your connection and try again.");
  }
}

/* ------------------------------------------------------------------ */
/* Public queue                                                        */
/* ------------------------------------------------------------------ */

/** One row as GET /api/relief-requests/public-queue returns it (already in serving order). */
export interface QueueEntryDto {
  /** e.g. "01-55695-2026", shown in the public Queue list. */
  referenceNumber?: string;
  /** Household name, e.g. "Juan D. Dela Cruz" (dashboard Now Serving banners). */
  name: string;
  priorityLevel: string;
  queueNumber: number | null;
  /** "2026-11-20", or null if not set yet. */
  scheduleDate: string | null;
  /** "09:30:00", or null if not set yet. */
  scheduleTime: string | null;
  site: string | null;
}

export async function fetchQueue(signal?: AbortSignal): Promise<QueueEntryDto[]> {
  return apiFetch<QueueEntryDto[]>('/relief-requests/public-queue', { method: 'GET', signal });
}

/* ------------------------------------------------------------------ */
/* Registration status (current batch)                                 */
/* ------------------------------------------------------------------ */

/** GET /api/relief-requests/registration-status */
export interface RegistrationStatus {
  /** Registration is open (the admin switched the relief goods banner on). */
  open: boolean;
  /** The batch reached its capacity. */
  full: boolean;
  batchNumber: number;
  capacity: number | null;
  registered: number;
  remaining: number | null;
  /** Households still waiting in the queue (any batch). */
  waiting: number;
  distributionDate: string | null;
  scheduleTime: string | null;
  location: string | null;
}

export const fetchRegistrationStatus = (signal?: AbortSignal) =>
  apiFetch<RegistrationStatus>('/relief-requests/registration-status', { method: 'GET', signal });

/** Why the form can't be used right now, or null if it can. */
export function unavailableReason(status: RegistrationStatus | null): 'closed' | 'full' | null {
  if (!status) return null;
  if (!status.open) return 'closed';
  if (status.full) return 'full';
  return null;
}

/* ------------------------------------------------------------------ */
/* Public name search                                                  */
/* ------------------------------------------------------------------ */

/** One household from GET /api/relief-requests/search?name=... */
export interface NameSearchResult {
  name: string;
  priorityLevel: string;
  /** UNCLAIMED or CLAIMED */
  claimStatus: string;
  /** Current place in line; null once claimed. */
  queueNumber: number | null;
  distributionDate: string | null;
  scheduleTime: string | null;
  site: string | null;
}

/** At least two letters are needed to search. */
export const isSearchableName = (value: string) => value.replace(/[^\p{L}]/gu, '').length >= 2;

/** Households whose name contains every word typed (up to 20). */
export const searchByName = (name: string, signal?: AbortSignal) =>
  apiFetch<NameSearchResult[]>(`/relief-requests/search?name=${encodeURIComponent(name.trim())}`, { method: 'GET', signal });

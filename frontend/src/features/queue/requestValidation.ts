import type { ReliefRequestForm, VulnerabilityKey } from '../../services/reliefRequests';

/**
 * Checks for the Request Relief Goods form. The backend (ReliefRequestSubmitController)
 * runs the same rules again, so these are for quick feedback, not security.
 */

/** Field keys shown in the form. Vulnerability files use "file-<id>". */
export type RequestFieldKey =
  | 'firstName'
  | 'middleInitial'
  | 'lastName'
  /** The whole name (e.g. the same name is already registered). */
  | 'name'
  | 'age'
  | 'contactNumber'
  | 'householdSize'
  | 'validId'
  | `file-${VulnerabilityKey}`;

export type RequestErrors = Partial<Record<RequestFieldKey, string>>;

const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_FILE_TYPES = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';

const NAME = /^\p{L}[\p{L} .'-]*$/u;
const WHOLE_NUMBER = /^\d{1,3}$/;
const PH_MOBILE = /^(09|\+639)\d{9}$/;

function validateNamePart(value: string, label: string): string | undefined {
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name) return `${label} is required.`;
  if (name.length > 50) return `${label} must be 50 characters or fewer.`;
  if (!NAME.test(name)) return 'Use letters, spaces, periods, apostrophes or hyphens only.';
  return undefined;
}

export const validateFirstName = (value: string) => validateNamePart(value, 'First name');
export const validateLastName = (value: string) => validateNamePart(value, 'Last name');

/** Optional; one letter, with or without a period ("D" or "D."). */
export function validateMiddleInitial(value: string): string | undefined {
  const text = value.trim();
  if (!text) return undefined;
  if (!/^\p{L}\.?$/u.test(text)) return 'Enter one letter, e.g. D.';
  return undefined;
}

export function validateAge(value: string): string | undefined {
  const text = value.trim();
  if (!text) return 'Age is required.';
  if (!WHOLE_NUMBER.test(text)) return 'Age must be a whole number.';
  const age = Number(text);
  if (age < 18) return 'The household representative must be at least 18.';
  if (age > 120) return 'Enter a valid age.';
  return undefined;
}

/** Optional; checked only when something was typed. */
export function validateContactNumber(value: string): string | undefined {
  const digits = value.replace(/[\s-]/g, '');
  if (!digits) return undefined;
  if (!PH_MOBILE.test(digits)) return 'Use an 11-digit mobile number, e.g. 0917-123-4567.';
  return undefined;
}

export function validateHouseholdSize(value: string): string | undefined {
  const text = value.trim();
  if (!text) return 'Household size is required.';
  if (!WHOLE_NUMBER.test(text)) return 'Household size must be a whole number.';
  const size = Number(text);
  if (size < 1 || size > 30) return 'Household size must be between 1 and 30.';
  return undefined;
}

/** File type is checked from its first bytes on the backend; here by name and MIME type. */
export function validateFile(file: File | null | undefined, required: boolean): string | undefined {
  if (!file) return required ? 'Please upload this ID.' : undefined;
  const name = file.name.toLowerCase();
  const okName = /\.(jpe?g|png|pdf)$/.test(name);
  const okType = !file.type || ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
  if (!okName || !okType) return 'Only JPG, PNG or PDF files are accepted.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_FILE_BYTES) return 'File is too large. The limit is 5 MB.';
  return undefined;
}

export function validateRequestForm(form: ReliefRequestForm): RequestErrors {
  const errors: RequestErrors = {
    firstName: validateFirstName(form.firstName),
    middleInitial: validateMiddleInitial(form.middleInitial),
    lastName: validateLastName(form.lastName),
    age: validateAge(form.age),
    contactNumber: validateContactNumber(form.contactNumber),
    householdSize: validateHouseholdSize(form.householdSize),
    validId: validateFile(form.validId, true),
  };
  for (const key of form.vulnerabilities) {
    errors[`file-${key}`] = validateFile(form.vulnerabilityFiles[key], true);
  }
  // Drop the empty entries so Object.keys(errors).length counts real problems.
  for (const key of Object.keys(errors) as RequestFieldKey[]) {
    if (!errors[key]) delete errors[key];
  }
  return errors;
}

/** Backend field name -> form field key, for errors the server sends back. */
export const SERVER_FIELD_TO_KEY: Record<string, RequestFieldKey> = {
  firstName: 'firstName',
  middleInitial: 'middleInitial',
  lastName: 'lastName',
  name: 'name',
  age: 'age',
  contactNumber: 'contactNumber',
  householdSize: 'householdSize',
  validId: 'validId',
  pwdId: 'file-pwd',
  seniorCitizenId: 'file-senior',
  singleParentId: 'file-single-parent',
  pregnancyRecord: 'file-pregnant',
};

/** "photo.jpg (1.2 MB)" */
export const describeFile = (file: File) =>
  `${file.name} (${file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`})`;

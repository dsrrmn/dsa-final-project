import { useState, type FormEvent } from 'react';
import type { VulnerabilityId } from '../../data/queue';
import {
  SubmitError,
  submitReliefRequest,
  type ReliefRequestForm,
  type SubmitResult,
} from '../../services/reliefRequests';
import {
  SERVER_FIELD_TO_KEY,
  validateAge,
  validateContactNumber,
  validateFile,
  validateFirstName,
  validateLastName,
  validateMiddleInitial,
  validateHouseholdSize,
  validateRequestForm,
  type RequestErrors,
  type RequestFieldKey,
} from './requestValidation';

interface UseReliefRequestFormOptions {
  /** Called with the saved request (reference number, queue number, priority). */
  onSubmit: (result: SubmitResult) => void;
  /** Called when the server says registration closed or the batch filled up while the form was open. */
  onUnavailable: (reason: 'closed' | 'full') => void;
}

type TextField = 'firstName' | 'middleInitial' | 'lastName' | 'age' | 'contactNumber' | 'householdSize';

const TEXT_VALIDATORS: Record<TextField, (value: string) => string | undefined> = {
  firstName: validateFirstName,
  middleInitial: validateMiddleInitial,
  lastName: validateLastName,
  age: validateAge,
  contactNumber: validateContactNumber,
  householdSize: validateHouseholdSize,
};

const EMPTY_FORM: ReliefRequestForm = {
  firstName: '',
  middleInitial: '',
  lastName: '',
  age: '',
  contactNumber: '',
  householdSize: '',
  vulnerabilities: new Set(),
  validId: null,
  vulnerabilityFiles: {},
};

/**
 * State, checks and submission of the "Request Relief Goods / Queue Number" form,
 * shared by the desktop popup and the mobile sheet so both behave the same.
 * Every field is checked as you leave it and again on Submit; the backend checks everything once more.
 * Priority comes from the ticked vulnerabilities (0 = Low, 1 = Medium, 2+ = High), each needing its ID.
 */
export function useReliefRequestForm({ onSubmit, onUnavailable }: UseReliefRequestFormOptions) {
  const [form, setForm] = useState<ReliefRequestForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const setError = (key: RequestFieldKey, message: string | undefined) =>
    setErrors((current) => {
      const next = { ...current };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });

  const setText = (field: TextField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    // Once a field shows an error, re-check it while typing so the message clears as soon as it's fixed.
    if (errors[field]) setError(field, TEXT_VALIDATORS[field](value));
    // Editing any part of the name clears "this name is already registered".
    if ((field === 'firstName' || field === 'middleInitial' || field === 'lastName') && errors.name) setError('name', undefined);
  };

  const toggleVulnerability = (id: VulnerabilityId, checked: boolean) => {
    setForm((current) => {
      const vulnerabilities = new Set(current.vulnerabilities);
      const vulnerabilityFiles = { ...current.vulnerabilityFiles };
      if (checked) vulnerabilities.add(id);
      else {
        vulnerabilities.delete(id);
        delete vulnerabilityFiles[id];
      }
      return { ...current, vulnerabilities, vulnerabilityFiles };
    });
    if (!checked) setError(`file-${id}`, undefined);
  };

  const setVulnerabilityFile = (id: VulnerabilityId, file: File | null) => {
    setForm((current) => {
      const vulnerabilityFiles = { ...current.vulnerabilityFiles };
      if (file) vulnerabilityFiles[id] = file;
      else delete vulnerabilityFiles[id];
      return { ...current, vulnerabilityFiles };
    });
    setError(`file-${id}`, file ? validateFile(file, true) : undefined);
  };

  const setValidId = (file: File | null) => {
    setForm((current) => ({ ...current, validId: file }));
    setError('validId', file ? validateFile(file, true) : undefined);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const found = validateRequestForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitReliefRequest(form);
      onSubmit(result);
    } catch (error) {
      if (error instanceof SubmitError && (error.code === 'REGISTRATION_CLOSED' || error.code === 'BATCH_FULL')) {
        onUnavailable(error.code === 'BATCH_FULL' ? 'full' : 'closed');
        return;
      }
      if (error instanceof SubmitError) {
        const fromServer: RequestErrors = {};
        // Errors for fields this form doesn't have are listed in the red box instead of being lost.
        const unmatched: string[] = [];
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          const key = SERVER_FIELD_TO_KEY[field];
          if (key) fromServer[key] = message;
          else unmatched.push(message);
        }
        setErrors(fromServer);
        setFormError(unmatched.length > 0 ? `${error.message} ${unmatched.join(' ')}` : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const ticked = form.vulnerabilities.size;
  const priorityPreview = ticked === 0 ? 'Low' : ticked === 1 ? 'Medium' : 'High';

  /** Checks one field when the user leaves it. */
  const blur = (field: TextField) => setError(field, TEXT_VALIDATORS[field](form[field]));

  return {
    form,
    errors,
    formError,
    submitting,
    priorityPreview,
    setText,
    blur,
    toggleVulnerability,
    setVulnerabilityFile,
    setValidId,
    handleSubmit,
  };
}

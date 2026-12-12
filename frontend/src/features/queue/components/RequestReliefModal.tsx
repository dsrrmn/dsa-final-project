import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { VULNERABILITIES } from '../../../data/queue';
import type { SubmitResult } from '../../../services/reliefRequests';
import { useReliefRequestForm } from '../useReliefRequestForm';
import { RequestField } from './RequestField';
import { ValidIdDropzone } from './ValidIdDropzone';
import { VulnerabilityOption } from './VulnerabilityOption';

interface RequestReliefModalProps {
  onCancel: () => void;
  /** Called with the saved request (reference number, queue number, priority). */
  onSubmit: (result: SubmitResult) => void;
  /** Called when the server says registration closed or the batch filled up while the form was open. */
  onUnavailable: (reason: 'closed' | 'full') => void;
}

/**
 * "Request Relief Goods/ Queue Number" popup over Queue (Figma 1540:4691).
 * The fields, checks and submission live in useReliefRequestForm (shared with the mobile sheet).
 */
export function RequestReliefModal({ onCancel, onSubmit, onUnavailable }: RequestReliefModalProps) {
  const {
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
  } = useReliefRequestForm({ onSubmit, onUnavailable });

  return (
    <Modal onClose={onCancel} labelledBy="request-relief-title">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="my-6 flex w-request flex-col rounded-feature bg-white pt-6.5 pr-11 pb-6.5 pl-11.5 font-display shadow-modal backdrop-blur-2xl"
      >
        <span className="-ml-2.75 flex h-9.75 w-57.75 shrink-0 items-center justify-center rounded-chip bg-status-dispatched/27 text-card-title font-bold text-request-chip-ink">
          RESIDENT VERIFICATION
        </span>
        <h2 id="request-relief-title" className="mt-2.25 -ml-1.5 text-black font-heading text-display">
          Request Relief Goods/ Queue Number
        </h2>
        <p className="-ml-0.5 text-body text-request-muted">
          Please fill out your details to request relief goods and receive queue number.
        </p>
        <p className="mt-3 flex min-h-11.5 items-center rounded-field bg-request-note px-5.25 py-2 text-label text-request-note-ink">
          <span>
            <strong className="mr-1 font-bold">Note:</strong> Only one (1) representative per household is authorized to
            request relief goods.
          </span>
        </p>

        {/* Name: first, middle initial, last. All three together are checked for duplicates. */}
        <div className="mt-4 grid grid-cols-[1fr_6.5rem_1fr] items-start gap-x-2.25">
          <RequestField
            name="firstName"
            label="First Name"
            required
            placeholder="e.g., Juan"
            autoComplete="given-name"
            maxLength={50}
            value={form.firstName}
            onChange={(value) => setText('firstName', value)}
            onBlur={() => blur('firstName')}
            error={errors.firstName}
          />
          <RequestField
            name="middleInitial"
            label="M.I."
            placeholder="D"
            autoComplete="additional-name"
            maxLength={2}
            value={form.middleInitial}
            onChange={(value) => setText('middleInitial', value.replace(/[^\p{L}.]/gu, '').toUpperCase())}
            onBlur={() => blur('middleInitial')}
            error={errors.middleInitial}
          />
          <RequestField
            name="lastName"
            label="Last Name"
            required
            placeholder="e.g., Dela Cruz"
            autoComplete="family-name"
            maxLength={50}
            value={form.lastName}
            onChange={(value) => setText('lastName', value)}
            onBlur={() => blur('lastName')}
            error={errors.lastName}
          />
        </div>
        {errors.name && (
          <p role="alert" className="mt-1.5 ml-2.5 text-subtitle leading-tight text-priority-high-border">
            {errors.name}
          </p>
        )}

        <div className="mt-6 grid grid-cols-3 items-start gap-x-2.25">
          <RequestField
            name="age"
            label="Age"
            required
            placeholder="e.g., 25"
            inputMode="numeric"
            maxLength={3}
            value={form.age}
            onChange={(value) => setText('age', value.replace(/\D/g, ''))}
            onBlur={() => blur('age')}
            error={errors.age}
          />
          <RequestField
            name="contactNumber"
            label="Contact Number"
            placeholder="09XX-XXX-XXXX"
            inputMode="tel"
            autoComplete="tel"
            maxLength={16}
            value={form.contactNumber}
            onChange={(value) => setText('contactNumber', value.replace(/[^\d+\s-]/g, ''))}
            onBlur={() => blur('contactNumber')}
            error={errors.contactNumber}
          />
          <RequestField
            name="householdSize"
            label="Household Size"
            required
            placeholder="e.g., 4"
            inputMode="numeric"
            maxLength={2}
            value={form.householdSize}
            onChange={(value) => setText('householdSize', value.replace(/\D/g, ''))}
            onBlur={() => blur('householdSize')}
            error={errors.householdSize}
          />
        </div>

        <p className="mt-4.75 flex items-baseline justify-between text-body text-black">
          <span>
            Household Vulnerabilities <span className="text-request-optional">(Optional)</span>
          </span>
          <span className="text-subtitle text-request-muted">
            Priority: <b className="text-black">{priorityPreview}</b>
          </span>
        </p>
        <fieldset className="mt-3.5 grid min-h-45.5 grid-cols-2 rounded-tile border border-black/34 pt-4.75 pl-5">
          <legend className="sr-only">Household Vulnerabilities</legend>
          {VULNERABILITIES.map((option, index) => (
            <div key={option.id} className={index % 2 === 1 ? 'ml-6.5' : ''}>
              <VulnerabilityOption
                option={option}
                checked={form.vulnerabilities.has(option.id)}
                onChange={(checked) => toggleVulnerability(option.id, checked)}
                file={form.vulnerabilityFiles[option.id]}
                onFile={(file) => setVulnerabilityFile(option.id, file)}
                error={errors[`file-${option.id}`]}
              />
            </div>
          ))}
        </fieldset>

        <div className="mt-5">
          <ValidIdDropzone file={form.validId} onFile={setValidId} error={errors.validId} />
        </div>

        {formError && (
          <p role="alert" className="mt-4 rounded-field border border-priority-high-border bg-priority-high/40 px-4 py-2 text-body text-navy">
            {formError}
          </p>
        )}

        <div className="mt-7 flex shrink-0 items-center justify-end gap-5.25 border-t border-panel-grey pt-7 pr-3">
          <Button variant="plain" size="bare" onClick={onCancel} className="h-12 w-46.25 rounded-card border border-panel-grey text-card-title font-bold text-black">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="darken"
            size="bare"
            disabled={submitting}
            className="h-12 w-46.25 rounded-card text-card-title font-bold"
          >
            {submitting ? 'Submitting…' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

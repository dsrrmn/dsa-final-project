import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import userIcon from '../../../../assets/incident-report/user.png';
import phoneIcon from '../../../../assets/incident-report/phone.png';
import { getReporterAccountPrefill } from '../../../../features/auth/accountSession';
import { useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileStepCard } from '../components/MobileStepCard';
import { MobileStepFooter } from '../components/MobileStepFooter';
import { MobileTextField } from '../components/MobileTextField';

/** Step 01: Reporter Information (mobile). */
export function MobileReporterInfoStep() {
  const navigate = useNavigate();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);
  const prefilledOnMount = useRef(false);

  const lockedAffiliation = getReporterAccountPrefill()?.reporterAffiliation ?? '';
  const affiliationLocked = Boolean(lockedAffiliation);

  useEffect(() => {
    if (prefilledOnMount.current) return;
    prefilledOnMount.current = true;
    const prefill = getReporterAccountPrefill();
    if (!prefill) return;
    const nextName = form.reporterName || prefill.reporterName;
    const nextAffiliation = prefill.reporterAffiliation || form.reporterAffiliation;
    const nextContact = form.reporterContact || prefill.reporterContact;
    if (nextName === form.reporterName && nextAffiliation === form.reporterAffiliation && nextContact === form.reporterContact) {
      return;
    }
    updateForm({
      firstName: form.firstName || prefill.firstName,
      middleName: form.middleName || prefill.middleName,
      lastName: form.lastName || prefill.lastName,
      reporterName: nextName,
      reporterAffiliation: nextAffiliation,
      reporterContact: nextContact,
    });
  }, [form.reporterAffiliation, form.reporterContact, form.reporterName, updateForm]);

  const handleContinue = () => {
    if (!form.reporterName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.reporterContact.trim()) {
      setError('Please enter your mobile number so dispatchers can contact you.');
      return;
    }
    setError(null);
    void navigate(reportStepPath('2'));
  };

  return (
    <MobileStepCard
      stage={1}
      title="Reporter Information"
      description="Provide your details first so barangay dispatchers can verify your report."
      footer={<MobileStepFooter onContinue={handleContinue} />}
    >
      <div className="flex flex-col gap-6 px-0.5 pt-6">
        <MobileTextField
          label="Full Name"
          required
          icon={userIcon}
          iconClass="size-4.5"
          placeholder="ex. Juan Dela Cruz"
          value={form.reporterName}
          onChange={(value) => {
            setError(null);
            updateForm({ reporterName: value });
          }}
        />
        <MobileTextField
          label="Affiliation / Role"
          icon={userIcon}
          iconClass="size-4.5"
          placeholder="ex. Barangay Resident, Rescuer, etc."
          value={lockedAffiliation || form.reporterAffiliation}
          readOnly={affiliationLocked}
          onChange={(value) => {
            if (!affiliationLocked) updateForm({ reporterAffiliation: value });
          }}
        />
        <MobileTextField
          label="Mobile Number"
          required
          type="tel"
          icon={phoneIcon}
          iconClass="size-6.75"
          placeholder="ex. 099X-XXX-XXXX"
          value={form.reporterContact}
          onChange={(value) => {
            setError(null);
            updateForm({ reporterContact: value });
          }}
        />
      </div>
      <label htmlFor="mobile-report-confidential" className="mt-7 flex cursor-pointer items-start gap-2.5 px-0.5">
        <input
          id="mobile-report-confidential"
          type="checkbox"
          checked={form.keepConfidential}
          onChange={(event) => updateForm({ keepConfidential: event.target.checked })}
          className="mt-0.5 size-mobile-check shrink-0 cursor-pointer rounded-control border border-field-border bg-white accent-primary"
        />
        <span className="text-mobile-check text-placeholder">
          Keep my name confidential on public community logs (visible only to dispatchers)
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-3 px-0.5 text-xs font-semibold text-exit">
          {error}
        </p>
      )}
    </MobileStepCard>
  );
}

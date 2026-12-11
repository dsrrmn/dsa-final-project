import { useState } from 'react';
import { useNavigate } from 'react-router';
import { clearIncidentDraft, useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { SubmittedReportModal } from '../../../../features/incident-report/components/SubmittedReportModal';
import { reportStepPath } from '../../../../features/incident-report/steps';
import type { IncidentPriority, IncidentResponseDto } from '../../../../features/incident-report/types';
import { createIncident } from '../../../../services/api';
import { MobileEvidenceDropzone } from '../components/MobileEvidenceDropzone';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';

function buildObservedIso(dateText: string, timeText: string): string | undefined {
  const combined = `${dateText} ${timeText}`.trim();
  if (!combined) return undefined;
  const parsed = new Date(combined);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return undefined;
}

function createSamplePngFile(): File {
  const pngBytes = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1,
    8, 2, 0, 0, 0, 144, 119, 83, 222, 0, 0, 0, 12, 73, 68, 65, 84, 8, 215, 99, 248, 207,
    192, 0, 0, 3, 1, 1, 0, 24, 221, 141, 176, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
  ]);
  return new File([pngBytes], 'sample-incident-photo.png', { type: 'image/png' });
}

/** Step 03.4: Photo / Video Evidence (mobile). Submits live report + evidence to /api/incidents. */
export function MobileEvidenceStep() {
  const navigate = useNavigate();
  const { form, updateForm, refreshSummary } = useIncidentReportForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<IncidentResponseDto | null>(null);

  const handleLoadSample = () => {
    const sample = createSamplePngFile();
    updateForm({ evidenceFiles: [...form.evidenceFiles, sample] });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!form.reporterName.trim() || !form.reporterContact.trim()) {
      setError('Reporter details from Step 1 are required before submitting.');
      return;
    }
    if (!form.category || !form.priority) {
      setError('Incident category and priority from Step 2 are required before submitting.');
      return;
    }
    if (!form.locationText.trim() && (form.latitude === null || form.longitude === null)) {
      setError('Incident location from Step 3.2 is required before submitting.');
      return;
    }
    if (!form.description.trim()) {
      setError('Incident description from Step 3.3 is required before submitting.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const affectedCount = form.estimatedAffectedPeople.trim()
        ? Number.parseInt(form.estimatedAffectedPeople.trim(), 10)
        : undefined;

      const created = await createIncident(
        {
          category: form.category.toUpperCase(),
          priority: form.priority.toUpperCase(),
          description: form.description.trim(),
          visibleHazards: form.visibleHazards.trim() || undefined,
          estimatedAffectedPeople: Number.isFinite(affectedCount) ? affectedCount : undefined,
          reporterName: form.reporterName.trim(),
          reporterAffiliation: form.reporterAffiliation.trim() || undefined,
          reporterContact: form.reporterContact.trim(),
          keepConfidential: form.keepConfidential,
          latitude: form.latitude ?? undefined,
          longitude: form.longitude ?? undefined,
          gpsAccuracyMeters: form.gpsAccuracyMeters ?? undefined,
          locationText: form.locationText.trim(),
          observedAt: buildObservedIso(form.dateObserved, form.timeObserved),
          authoritiesNotified: form.authoritiesNotified,
          hazardTags: form.hazardTags,
        },
        form.evidenceFiles,
      );

      clearIncidentDraft();
      setSubmittedReport(created);
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit incident report.');
    } finally {
      setSubmitting(false);
    }
  };

  const modalPriority = (submittedReport?.priority.toLowerCase() ?? form.priority ?? 'critical') as IncidentPriority;

  return (
    <>
      <MobileLocationDetailsCard
        onBack={() => void navigate(reportStepPath('3-3'))}
        onContinue={() => void handleSubmit()}
        continueLabel={submitting ? 'Submitting...' : 'Submit'}
        continueDisabled={submitting}
      >
        <div className="mt-3.5 flex items-baseline justify-between px-1">
          <div>
            <h2 className="text-mobile-section font-bold text-navy">Photo / Video Evidence</h2>
            <span className="text-xs text-placeholder">(Optional)</span>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="cursor-pointer text-xs font-semibold text-primary hover:underline"
          >
            + Load Sample
          </button>
        </div>
        <div className="-mx-2 mt-3">
          <MobileEvidenceDropzone
            files={form.evidenceFiles}
            onAddFiles={(incoming) => updateForm({ evidenceFiles: [...form.evidenceFiles, ...incoming] })}
            onRemoveFile={(index) =>
              updateForm({ evidenceFiles: form.evidenceFiles.filter((_, idx) => idx !== index) })
            }
          />
        </div>
        {error && (
          <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-exit">
            <span>{error}</span>
            {error.includes('Step ') && (
              <button
                type="button"
                onClick={() => void navigate(reportStepPath('1'))}
                className="cursor-pointer underline hover:text-primary"
              >
                Go to Step 1
              </button>
            )}
          </div>
        )}
        <hr className="mt-4 border-panel-grey" />
      </MobileLocationDetailsCard>
      {submittedReport && (
        <div className="fixed inset-0 z-1000">
          <SubmittedReportModal
            priority={modalPriority}
            report={submittedReport}
            onClose={() => setSubmittedReport(null)}
            className="zoom-mobile-popup"
          />
        </div>
      )}
    </>
  );
}

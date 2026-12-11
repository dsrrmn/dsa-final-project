import { useState } from 'react';
import { useNavigate } from 'react-router';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../../data/incidentReport';
import { useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { reportStepPath } from '../../../../features/incident-report/steps';
import type { IncidentPriority } from '../../../../features/incident-report/types';
import { MobileCategoryOption } from '../components/MobileCategoryOption';
import { MobilePriorityOption } from '../components/MobilePriorityOption';
import { MobileSlaChip } from '../components/MobileSlaChip';
import { MobileStepCard } from '../components/MobileStepCard';
import { MobileStepFooter } from '../components/MobileStepFooter';

const SLA_BY_PRIORITY: Record<IncidentPriority, string> = {
  critical: 'SLA: Immediate Life-Safety Dispatch',
  high: 'SLA: < 15 mins dispatch',
  medium: 'Est. Dispatch < 45 mins',
  low: 'Scheduled Maintenance Queue',
};

/** Step 02: Incident & Priority (mobile). */
export function MobileIncidentPriorityStep() {
  const navigate = useNavigate();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!form.category) {
      setError('Please select an incident category.');
      return;
    }
    if (!form.priority) {
      setError('Please select an urgency / priority level.');
      return;
    }
    setError(null);
    void navigate(reportStepPath('3-1'));
  };

  return (
    <MobileStepCard
      stage={2}
      title="Incident & Priority"
      description="Select the category that best describes the emergency and assign its urgency level."
      footer={
        <MobileStepFooter
          onBack={() => void navigate(reportStepPath('1'))}
          onContinue={handleContinue}
        />
      }
    >
      <p className="mt-6 px-1 text-mobile-field-label font-bold text-navy">Select Incident Category *</p>
      <div className="mt-4 grid grid-cols-3 gap-2 px-1">
        {INCIDENT_CATEGORIES.map((choice) => (
          <MobileCategoryOption
            key={choice.value}
            choice={choice}
            selected={form.category === choice.value}
            onSelect={(value) => {
              setError(null);
              updateForm({ category: value });
            }}
          />
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between gap-2 px-1">
        <span className="text-mobile-field-label font-bold whitespace-nowrap text-navy">Urgency / Priority Level *</span>
        <MobileSlaChip label={form.priority ? SLA_BY_PRIORITY[form.priority] : undefined} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-1.5 gap-y-3.5">
        {INCIDENT_PRIORITIES.map((choice) => (
          <MobilePriorityOption
            key={choice.value}
            choice={choice}
            selected={form.priority === choice.value}
            onSelect={(value) => {
              setError(null);
              updateForm({ priority: value });
            }}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 px-1 text-xs font-semibold text-exit">
          {error}
        </p>
      )}
    </MobileStepCard>
  );
}

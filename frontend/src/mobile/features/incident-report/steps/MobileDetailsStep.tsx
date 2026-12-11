import { useState } from 'react';
import { useNavigate } from 'react-router';
import { HAZARD_TAGS } from '../../../../data/reportStepThree';
import { useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';

/** Step 03.3: Details and Hazards (mobile). */
export function MobileDetailsStep() {
  const navigate = useNavigate();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    const exists = form.hazardTags.includes(tag);
    updateForm({
      hazardTags: exists ? form.hazardTags.filter((item) => item !== tag) : [...form.hazardTags, tag],
    });
  };

  const handleContinue = () => {
    if (!form.description.trim()) {
      setError('Please describe what happened so responders know what to expect.');
      return;
    }
    setError(null);
    void navigate(reportStepPath('3-4'));
  };

  return (
    <MobileLocationDetailsCard
      onBack={() => void navigate(reportStepPath('3-2'))}
      onContinue={handleContinue}
    >
      <h2 className="mt-1 px-1 text-mobile-section font-bold text-navy">Incident Details &amp; Hazards</h2>
      <p className="px-1 text-xs text-placeholder">Tap tags to quick-add</p>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2.5">
        {HAZARD_TAGS.map((tag) => {
          const selected = form.hazardTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleTag(tag)}
              className={`flex h-mobile-hazard-tag cursor-pointer items-center justify-center rounded-mobile-tag border text-mobile-priority font-extrabold whitespace-nowrap shadow-raised transition ${
                selected
                  ? 'border-priority-high-border bg-priority-high/35 text-priority-high-border'
                  : 'border-outline bg-white text-black hover:border-primary'
              }`}
            >
              {selected ? `✓ ${tag}` : `+ ${tag}`}
            </button>
          );
        })}
      </div>
      <textarea
        value={form.description}
        onChange={(event) => {
          setError(null);
          updateForm({ description: event.target.value });
        }}
        placeholder="Describe what happened, visible hazards, and estimated number of people affected."
        aria-label="Incident description"
        className="-mx-2 mt-4.5 h-mobile-hazard-notes resize-none rounded-mobile-tag border border-outline bg-card px-3.5 py-4 text-mobile-field text-navy shadow-raised outline-none placeholder:text-placeholder focus:border-primary"
      />
      <div className="-mx-2 mt-2.5 grid grid-cols-2 gap-2">
        <input
          type="text"
          value={form.visibleHazards}
          onChange={(event) => updateForm({ visibleHazards: event.target.value })}
          placeholder="Visible hazards (opt.)"
          aria-label="Visible hazards"
          className="h-9 rounded-card border border-outline bg-white px-2.5 text-xs text-navy outline-none focus:border-primary"
        />
        <input
          type="number"
          min={0}
          value={form.estimatedAffectedPeople}
          onChange={(event) => updateForm({ estimatedAffectedPeople: event.target.value })}
          placeholder="Affected people (opt.)"
          aria-label="Estimated affected people"
          className="h-9 rounded-card border border-outline bg-white px-2.5 text-xs text-navy outline-none focus:border-primary"
        />
      </div>
      {error && (
        <p role="alert" className="mt-2.5 px-1 text-xs font-semibold text-exit">
          {error}
        </p>
      )}
    </MobileLocationDetailsCard>
  );
}

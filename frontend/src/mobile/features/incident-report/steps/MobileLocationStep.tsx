import { useState } from 'react';
import { useNavigate } from 'react-router';
import pinIcon from '../../../../assets/incident-report/pin.png';
import calendarIcon from '../../../../assets/incident-report/calendar.png';
import timeIcon from '../../../../assets/incident-report/time.png';
import { useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';
import { MobileRaisedField } from '../components/MobileRaisedField';

/** Step 03.2: Location, Date and Time (mobile). */
export function MobileLocationStep() {
  const navigate = useNavigate();
  const { form, updateForm, gpsStatus, gpsError, repinGps } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!form.locationText.trim() && (form.latitude === null || form.longitude === null)) {
      setError('Please enter the Purok / landmark or pin your GPS location.');
      return;
    }
    setError(null);
    void navigate(reportStepPath('3-3'));
  };

  const gpsSummary =
    form.latitude !== null && form.longitude !== null
      ? `GPS: ${form.latitude.toFixed(4)}, ${form.longitude.toFixed(4)}`
      : gpsStatus === 'locating'
        ? 'Pinning GPS...'
        : gpsError || 'GPS not pinned';

  return (
    <MobileLocationDetailsCard
      onBack={() => void navigate(reportStepPath('3-1'))}
      onContinue={handleContinue}
    >
      <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
        <h2 className="text-mobile-section font-bold text-navy">Location</h2>
        <div className="flex items-center gap-2">
          <span className="text-2xs font-semibold text-placeholder">{gpsSummary}</span>
          <button
            type="button"
            onClick={repinGps}
            className="cursor-pointer rounded-pill border border-primary/40 bg-white px-2.5 py-0.5 text-2xs font-bold text-primary"
          >
            {gpsStatus === 'locating' ? 'Pinning...' : 'Re-pin GPS'}
          </button>
        </div>
      </div>
      <MobileRaisedField
        className="mt-1 px-1.5"
        labelClass="mb-3"
        label="Purok / Street / Nearest Landmark *"
        icon={pinIcon}
        iconClass="size-mobile-pin"
        boxClass="h-mobile-landmark gap-1 rounded-mobile-hotline pl-3"
        placeholder="ex. Purok 5, Rizal Street, Red Gate"
        value={form.locationText}
        onChange={(value) => {
          setError(null);
          updateForm({ locationText: value });
        }}
      />
      <MobileRaisedField
        className="mt-5 px-1"
        labelClass="mb-1.5"
        label="Date Observed"
        icon={calendarIcon}
        iconClass="size-6"
        boxClass="h-mobile-date gap-2.5 rounded-mobile-hotline pl-5.5"
        placeholder="ex. November 18, 2026"
        value={form.dateObserved}
        onChange={(value) => updateForm({ dateObserved: value })}
      />
      <MobileRaisedField
        className="mt-4 px-1"
        labelClass="mb-1.5"
        label="Time Observed"
        icon={timeIcon}
        iconClass="size-6"
        boxClass="h-mobile-date gap-3 rounded-mobile-hotline pl-5.5"
        placeholder="ex. 8:59 PM"
        value={form.timeObserved}
        onChange={(value) => updateForm({ timeObserved: value })}
      />
      {error && (
        <p role="alert" className="mt-3 px-1 text-xs font-semibold text-exit">
          {error}
        </p>
      )}
      <hr className="mx-2.5 mt-12 border-panel-grey" />
    </MobileLocationDetailsCard>
  );
}

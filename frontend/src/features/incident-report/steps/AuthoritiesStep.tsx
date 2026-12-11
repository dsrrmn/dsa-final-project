import { useNavigate } from 'react-router';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { AuthoritiesPrompt } from '../components/AuthoritiesPrompt';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SuggestedHotlines } from '../components/SuggestedHotlines';
import { reportStepPath } from '../steps';

/**
 * Step 03.1: Authorities Notified (Figma: Incident Report - 03.1, 1:15).
 * YES goes straight to the location section (03.2). NO shows the hotlines; Continue then goes to 03.2.
 */
export function AuthoritiesStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const toLocation = () => void navigate(withBase(reportStepPath('3-2')));

  return (
    <LocationDetailsCard onBack={() => void navigate(withBase(reportStepPath('2')))} onContinue={toLocation}>
      <div>
        <AuthoritiesPrompt
          notified={form.authoritiesNotified}
          onChange={(authoritiesNotified) => {
            updateForm({ authoritiesNotified });
            if (authoritiesNotified) toLocation();
          }}
        />
      </div>
      <SuggestedHotlines />
    </LocationDetailsCard>
  );
}

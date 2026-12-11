import sirenIcon from '../../../../assets/incident-report/siren.png';
import { MobileYesNoToggle } from './MobileYesNoToggle';

interface MobileAuthoritiesPromptProps {
  notified: boolean;
  onChange?: (notified: boolean) => void;
}

/** "Authorities Notified (Police / 911 / BFP)" row with interactive YES / NO switch. */
export function MobileAuthoritiesPrompt({ notified, onChange }: MobileAuthoritiesPromptProps) {
  return (
    <div className="flex gap-1.5">
      <img src={sirenIcon} alt="" className="mt-0.5 size-mobile-siren shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-mobile-field font-bold whitespace-nowrap text-navy">Authorities Notified (Police / 911 / BFP)</h2>
        <div className="flex items-start gap-2">
          <p className="flex-1 text-mobile-fine leading-tight text-placeholder">
            Have you already contacted an emergency authority or rescue team?
          </p>
          <span className="mt-1">
            <MobileYesNoToggle value={notified} onChange={onChange} />
          </span>
        </div>
      </div>
    </div>
  );
}

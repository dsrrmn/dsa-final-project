import { UnderlineTab } from '../../../../components/UnderlineTab';
import { setTemperatureUnit, useTemperatureUnit } from '../../../../lib/temperatureUnit';

/** °C / °F switch for the weather details. The choice is shared with mobile and remembered. */
export function UnitToggle() {
  const { unit } = useTemperatureUnit();
  return (
    <div role="tablist" aria-label="Temperature unit" className="flex gap-4.5">
      <UnderlineTab label="°C" active={unit === 'C'} tone="light" onClick={() => setTemperatureUnit('C')} />
      <UnderlineTab label="°F" active={unit === 'F'} tone="light" onClick={() => setTemperatureUnit('F')} />
    </div>
  );
}

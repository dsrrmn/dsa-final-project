import { ForecastIconImage } from '../../../../features/dashboard/components/weather/ForecastIconImage';
import { useTemperatureUnit } from '../../../../lib/temperatureUnit';
import type { ForecastDay } from '../../../../types/dashboard';

interface MobileFiveDayRowProps {
  day: ForecastDay;
  isToday: boolean;
}

/** One row of the 5-Day Forecast (Figma day/Today ...): day, icon, condition, rain chance, high. */
export function MobileFiveDayRow({ day, isToday }: MobileFiveDayRowProps) {
  const { deg } = useTemperatureUnit();
  return (
    <li className="flex items-center gap-2 border-b border-forecast-ink/8 py-0.75">
      <p className="flex w-21 shrink-0 items-end gap-1.25">
        <span className={`text-xs leading-[normal] text-forecast-ink ${isToday ? 'font-semibold' : 'font-medium'}`}>{day.day}</span>
        <span className="text-mobile-date text-slate/65">{day.date}</span>
      </p>
      <ForecastIconImage icon={day.icon} className="size-4.5" />
      <span className="min-w-0 flex-1 text-mobile-row text-slate/95">{day.condition}</span>
      <span className="w-7.5 shrink-0 text-right text-layer text-accent">{day.rainChancePct}%</span>
      <span className="w-7 shrink-0 text-right text-mobile-high font-semibold text-forecast-ink">{deg(day.highC)}°</span>
    </li>
  );
}

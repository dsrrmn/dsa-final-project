import { useTemperatureUnit } from '../../../../lib/temperatureUnit';
import type { ForecastDay } from '../../../../types/dashboard';
import { ForecastIconImage } from './ForecastIconImage';
import { TempRangeBar } from './TempRangeBar';

interface ForecastRowProps {
  day: ForecastDay;
  isToday: boolean;
}

/** One row of the 5-Day Forecast table. */
export function ForecastRow({ day, isToday }: ForecastRowProps) {
  const { deg } = useTemperatureUnit();
  return (
    <li className="flex items-center gap-2.5 border-b border-forecast-ink/7 py-1 text-subtitle">
      <p className="flex w-25 shrink-0 items-center gap-2">
        <span className={`text-forecast-ink ${isToday ? 'font-semibold' : 'font-medium'}`}>{day.day}</span>
        <span className="text-caption text-slate/80">{day.date}</span>
      </p>
      <ForecastIconImage icon={day.icon} className="size-6" />
      <span className="w-27.5 shrink-0 text-slate/93">{day.condition}</span>
      <span className="w-11 shrink-0 text-caption text-accent">{day.rainChancePct}%</span>
      <span className="w-9 shrink-0 text-right text-slate/82">{deg(day.lowC)}°</span>
      <TempRangeBar lowC={day.lowC} highC={day.highC} />
      <span className="w-10 shrink-0 text-right font-semibold text-forecast-ink">{deg(day.highC)}°</span>
    </li>
  );
}

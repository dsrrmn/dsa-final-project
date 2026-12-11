import { useTemperatureUnit } from '../../../../lib/temperatureUnit';
import type { ForecastDay } from '../../../../types/dashboard';
import { ForecastIconImage } from './ForecastIconImage';

interface DayForecastCardProps {
  day: ForecastDay;
  /** The first card carries the blue rule; the others get a left divider. */
  first: boolean;
}

/** One day in "The next 3 days" strip. */
export function DayForecastCard({ day, first }: DayForecastCardProps) {
  const { deg } = useTemperatureUnit();
  return (
    <div className={`flex flex-1 flex-col gap-2.5 pr-4 ${first ? '' : 'border-l border-forecast-ink/10 pl-6'}`}>
      <span className={`h-0.5 ${first ? 'bg-accent' : 'bg-transparent'}`} />
      <p className="flex items-end gap-2 whitespace-nowrap">
        <span className="text-caption font-semibold tracking-day text-forecast-ink uppercase">{day.day}</span>
        <span className="text-caption text-slate/80">{day.date}</span>
      </p>
      <div className="flex items-center gap-3.5">
        <ForecastIconImage icon={day.icon} className="size-9.5" />
        <p className="flex items-end gap-2 whitespace-nowrap">
          <span className="text-kpi-value leading-8.5 font-medium text-forecast-ink">{deg(day.highC)}°</span>
          <span className="text-label text-slate/82">{deg(day.lowC)}°</span>
        </p>
      </div>
      <p className="flex gap-3 text-caption whitespace-nowrap">
        <span className="text-slate/93">{day.condition}</span>
        <span className="text-accent">{day.rainChancePct}% rain</span>
      </p>
    </div>
  );
}

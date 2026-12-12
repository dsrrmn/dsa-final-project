import { ForecastIconImage } from '../../../../features/dashboard/components/weather/ForecastIconImage';
import { useTemperatureUnit } from '../../../../lib/temperatureUnit';
import type { ForecastDay } from '../../../../types/dashboard';

interface MobileNextDayRowProps {
  day: ForecastDay;
}

/** One day of "The next 3 days" (Figma day/Thu ...), with the desktop forecast icons. */
export function MobileNextDayRow({ day }: MobileNextDayRowProps) {
  const { deg } = useTemperatureUnit();
  return (
    <li className="flex items-center gap-2.5 border-b border-forecast-ink/10 py-1.5">
      <p className="flex w-11 shrink-0 flex-col gap-px text-mobile-fine">
        <span className="font-semibold tracking-mobile-day text-forecast-ink uppercase">{day.day}</span>
        <span className="text-slate/70">{day.date}</span>
      </p>
      <ForecastIconImage icon={day.icon} className="size-6.5" />
      <p className="flex items-end gap-1.25">
        <span className="text-mobile-condition font-medium text-forecast-ink">{deg(day.highC)}°</span>
        <span className="text-xs leading-[normal] text-slate/70">{deg(day.lowC)}°</span>
      </p>
      <p className="ml-auto flex flex-col items-end gap-px text-layer">
        <span className="text-slate/95">{day.condition}</span>
        <span className="text-accent">{day.rainChancePct}% rain</span>
      </p>
    </li>
  );
}

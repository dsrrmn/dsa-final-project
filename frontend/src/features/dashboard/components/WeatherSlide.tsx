import { Link } from 'react-router';
import rainIcon from '../../../assets/dashboard/weather-rain.svg';
import type { WeatherReading } from '../../../types/dashboard';
import { StatDivider } from './StatDivider';
import { WeatherStat } from './WeatherStat';

interface WeatherSlideProps {
  weather: WeatherReading;
  /** Where the card leads when clicked (Main Dashboard - During Typhoon). */
  to: string;
}

export function WeatherSlide({ weather, to }: WeatherSlideProps) {
  return (
    <Link to={to} className="relative flex w-full items-center py-6 pr-20 pl-24 text-card" aria-label="Open weather details">
      <div className="flex w-88 shrink-0 items-center">
        <div className="flex min-w-38.75 shrink-0 flex-col gap-1 pr-2">
          <span className="type-section-header">TODAY</span>
          <span className="font-heading text-hero leading-none font-bold tracking-[-0.02em] tabular-nums">
            {weather.temperatureC}°C
          </span>
          <span className="font-heading text-kpi-value tabular-nums">
            {weather.temperatureF}°F
          </span>
          <span className="type-caption text-surface tabular-nums">Feels like {weather.feelsLikeC}°</span>
        </div>
        <img src={rainIcon} alt="" className="h-35.5 w-42 shrink-0" />
      </div>

      <StatDivider className="h-40" />

      <div className="flex flex-1 flex-col gap-6 pl-11">
        <span className="font-heading text-card-title">{weather.dateLabel}</span>
        <div className="flex items-stretch gap-7">
          <WeatherStat label="Wind" value={String(weather.windKph)} unit="km/h" />
          <StatDivider />
          <WeatherStat label="Humidity" value={String(weather.humidityPct)} unit="%" />
          <StatDivider />
          <WeatherStat label="Rain chance" value={String(weather.rainChancePct)} unit="% today" />
          <StatDivider />
          <WeatherStat label="UV index" value={String(weather.uvIndex ?? '—')} unit="daily max" />
        </div>
      </div>
    </Link>
  );
}

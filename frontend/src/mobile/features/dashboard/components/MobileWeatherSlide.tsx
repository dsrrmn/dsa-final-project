import { Link } from 'react-router';
import rainIcon from '../../../../assets/dashboard/weather-rain.svg';
import type { WeatherReading } from '../../../../types/dashboard';
import { MobileWeatherMetric } from './MobileWeatherMetric';

interface MobileWeatherSlideProps {
  weather: WeatherReading;
  /** Where the card leads (Main Dashboard - During Typhoon). */
  to: string;
}

/** Today's weather (Figma Card, Property 1=Weather 1710:15254). Uses the desktop rain icon. */
export function MobileWeatherSlide({ weather, to }: MobileWeatherSlideProps) {
  return (
    <Link to={to} aria-label="Open weather details" className="flex size-full flex-col px-7.5 pt-4 text-card">
      <div className="flex items-start justify-between pl-1.5">
        <div className="flex flex-col font-display">
          <span className="text-base font-medium">TODAY</span>
          <span className="text-mobile-temp font-bold tracking-mobile-temp">{weather.temperatureC}°C</span>
          <span className="-mt-1.5 text-xl font-medium">{weather.temperatureF}°F</span>
          <span className="-mt-2 font-sans text-base text-surface">Feels like {weather.feelsLikeC}°</span>
        </div>
        <img src={rainIcon} alt="" className="mt-2 mr-0.5 h-28.5 w-35 object-contain" />
      </div>
      <span className="font-display text-xl font-medium">{weather.dateLabel}</span>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        <MobileWeatherMetric label="Wind" value={String(weather.windKph)} unit="km/h" />
        <MobileWeatherMetric label="Humidity" value={String(weather.humidityPct)} unit="%" />
        <MobileWeatherMetric label="Rain chance" value={String(weather.rainChancePct)} unit="% today" />
        <MobileWeatherMetric label="UV index" value={String(weather.uvIndex ?? '—')} unit="daily max" />
      </div>
    </Link>
  );
}

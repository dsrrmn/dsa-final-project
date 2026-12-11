import type { WeatherDailyForecast, WeatherReport } from '../types/drrm';
import type { CurrentConditions, ForecastDay, ForecastIcon, WeatherReading } from '../types/dashboard';

/**
 * Turns the backend's OpenWeather snapshot (GET /api/weather) into the shapes the dashboard
 * weather card and weather details already draw. Dates use the location's own UTC offset, so
 * labels show Bacacay's day even when the browser is in another time zone.
 */

/** The weather location's wall-clock time for an epoch second, as a Date read with timeZone 'UTC'. */
function localDate(epochSeconds: number, offsetSeconds: number): Date {
  return new Date((epochSeconds + offsetSeconds) * 1000);
}

function format(epochSeconds: number, offsetSeconds: number, options: Intl.DateTimeFormatOptions): string {
  return localDate(epochSeconds, offsetSeconds).toLocaleString('en-US', { ...options, timeZone: 'UTC' });
}

const round = (value: number) => Math.round(value);
/** UV index to one decimal, like the design's 2.1 (Open-Meteo sends e.g. 6.35). */
const uvLabel = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10);

/** "light rain" → "Light rain", as the design writes conditions. */
function sentenceCase(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/** OpenWeather condition codes (https://openweathermap.org/weather-conditions) to the design's four icons. */
function forecastIcon(weatherId: number): ForecastIcon {
  if (weatherId >= 200 && weatherId < 600) return 'rain'; // thunderstorm, drizzle, rain
  if (weatherId === 800) return 'sun';
  if (weatherId === 801 || weatherId === 802) return 'partly';
  return 'cloud'; // snow, mist/haze, broken or overcast clouds
}

/** The dashboard banner's "TODAY" slide. */
export function weatherReadingFrom(report: WeatherReport): WeatherReading {
  const { current, today, timezoneOffsetSeconds: offset } = report;
  return {
    dateLabel: format(current.observedAtEpoch, offset, { weekday: 'long', month: 'long', day: 'numeric' }),
    temperatureC: round(current.temperatureC),
    temperatureF: round((current.temperatureC * 9) / 5 + 32),
    feelsLikeC: round(current.feelsLikeC),
    windKph: round(current.windKph),
    humidityPct: current.humidityPercent,
    rainChancePct: today.rainChancePercent,
    uvIndex: uvLabel(today.uvIndex),
  };
}

/** Left column of the weather details. */
export function currentConditionsFrom(report: WeatherReport): CurrentConditions {
  const { current, today, timezoneOffsetSeconds: offset } = report;
  return {
    dateLabel: format(current.observedAtEpoch, offset, { weekday: 'long', month: 'long', day: 'numeric' }),
    temperatureC: round(current.temperatureC),
    condition: sentenceCase(current.description),
    feelsLikeC: round(current.feelsLikeC),
    highC: round(today.highC),
    lowC: round(today.lowC),
    windKph: round(current.windKph),
    humidityPct: current.humidityPercent,
    rainChancePct: today.rainChancePercent,
    rainfallMm: current.rainfallMm,
    uvIndex: uvLabel(today.uvIndex),
    updatedAt: format(current.observedAtEpoch, offset, { hour: 'numeric', minute: '2-digit' }),
  };
}

function forecastDayFrom(day: WeatherDailyForecast, offset: number, isToday: boolean): ForecastDay {
  return {
    id: String(day.dateEpoch),
    day: isToday ? 'Today' : format(day.dateEpoch, offset, { weekday: 'short' }),
    date: format(day.dateEpoch, offset, { month: 'short', day: 'numeric' }),
    icon: forecastIcon(day.weatherId),
    condition: sentenceCase(day.description),
    rainChancePct: day.rainChancePercent,
    highC: round(day.highC),
    lowC: round(day.lowC),
  };
}

/** Today first, then the following days (OpenWeather's free plan covers about five days). */
export function forecastDaysFrom(report: WeatherReport): ForecastDay[] {
  const offset = report.timezoneOffsetSeconds;
  const later = report.forecast.filter((day) => day.dateEpoch > report.today.dateEpoch);
  return [forecastDayFrom(report.today, offset, true), ...later.map((day) => forecastDayFrom(day, offset, false))];
}

/** Caption under "The next 3 days", e.g. "Tomorrow through Saturday". */
export function nextDaysCaption(days: readonly ForecastDay[], report: WeatherReport | null): string {
  const last = days.at(-1);
  if (!report || !last) return 'Tomorrow through Saturday';
  return `Tomorrow through ${format(Number(last.id), report.timezoneOffsetSeconds, { weekday: 'long' })}`;
}

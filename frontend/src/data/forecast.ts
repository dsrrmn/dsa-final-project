import type { CurrentConditions, ForecastDay } from '../types/dashboard';

/** Weather details panel (Figma 413:911). Mock values copied from the design. */
export const CURRENT_CONDITIONS: CurrentConditions = {
  dateLabel: 'Wednesday, November 18',
  temperatureC: 27,
  condition: 'Heavy rain',
  feelsLikeC: 30,
  highC: 29,
  lowC: 25,
  windKph: 45,
  humidityPct: 92,
  rainChancePct: 90,
  rainfallMm: 12.5,
  uvIndex: 2.1,
  updatedAt: '10:00 AM',
};

/** The forecast list: today plus the next four days (the live OpenWeather data covers five days). */
export const FORECAST_DAYS = 5;

export const FIVE_DAY_FORECAST: readonly ForecastDay[] = [
  { id: 'nov-18', day: 'Today', date: 'Nov 18', icon: 'rain', condition: 'Heavy rain', rainChancePct: 90, lowC: 25, highC: 29 },
  { id: 'nov-19', day: 'Thu', date: 'Nov 19', icon: 'rain', condition: 'Light rain', rainChancePct: 60, lowC: 25, highC: 31 },
  { id: 'nov-20', day: 'Fri', date: 'Nov 20', icon: 'cloud', condition: 'Cloudy', rainChancePct: 40, lowC: 25, highC: 31 },
  { id: 'nov-21', day: 'Sat', date: 'Nov 21', icon: 'partly', condition: 'Partly cloudy', rainChancePct: 20, lowC: 26, highC: 32 },
  { id: 'nov-22', day: 'Sun', date: 'Nov 22', icon: 'sun', condition: 'Sunny', rainChancePct: 10, lowC: 26, highC: 33 },
];

/** "The next 3 days" strip: tomorrow through Saturday. */
export const NEXT_THREE_DAYS = FIVE_DAY_FORECAST.slice(1, 4);

/** Temperature scale for the HIGH / LOW range bars (the design maps 24°–34° to the bar width). */
export const TEMP_SCALE = { minC: 24, maxC: 34 } as const;

export const FORECAST_TABS = ['Today', '3-Day', '5-Day Forecast'] as const;
export type ForecastTab = (typeof FORECAST_TABS)[number];

/** Which forecast blocks a tab shows: Today is the full overview, the others narrow it to one block. */
export function forecastSections(tab: ForecastTab) {
  return { nextDays: tab !== '5-Day Forecast', allDays: tab !== '3-Day' };
}

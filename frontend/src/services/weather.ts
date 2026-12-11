import type { WeatherReport } from '../types/drrm';
import { apiFetch } from './api';

/** Latest cached OpenWeather snapshot (GET /api/weather). 503 while the backend has none yet. */
export function fetchWeatherReport(): Promise<WeatherReport> {
  return apiFetch<WeatherReport>('/weather', { cache: 'no-store' });
}

/**
 * Asks the backend to fetch OpenWeather again (POST /api/weather/refresh-now). The backend
 * allows this once every five minutes; a 429 rejects with its "please wait" message.
 */
export function refreshWeatherReport(): Promise<WeatherReport> {
  return apiFetch<WeatherReport>('/weather/refresh-now', { method: 'POST', cache: 'no-store' });
}

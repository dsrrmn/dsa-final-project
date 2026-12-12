import { useSyncExternalStore } from 'react';
import { WEATHER_TODAY } from '../../data/dashboard';
import { CURRENT_CONDITIONS, FIVE_DAY_FORECAST, FORECAST_DAYS, NEXT_THREE_DAYS } from '../../data/forecast';
import { currentConditionsFrom, forecastDaysFrom, nextDaysCaption, weatherReadingFrom } from '../../data/weather';
import { fetchWeatherReport, refreshWeatherReport } from '../../services/weather';
import type { WeatherReport } from '../../types/drrm';
import type { CurrentConditions, ForecastDay, WeatherReading } from '../../types/dashboard';

/**
 * - loading: first request in flight (sample numbers shown meanwhile).
 * - live: numbers come from the backend's OpenWeather snapshot.
 * - sample: the backend couldn't be reached or has no snapshot yet, so the design's sample stays up.
 */
type WeatherSource = 'loading' | 'live' | 'sample';

interface WeatherState {
  source: WeatherSource;
  /** Banner slide on the dashboard. */
  reading: WeatherReading;
  /** Left column of the weather details. */
  conditions: CurrentConditions;
  /** Today first, then the following days. */
  days: readonly ForecastDay[];
  /** The three days after today. */
  nextDays: readonly ForecastDay[];
  /** Caption under "The next 3 days". */
  nextDaysCaption: string;
  /** Message from the last failed manual refresh (e.g. the five-minute cooldown). */
  refreshError: string | null;
}

const SAMPLE: WeatherState = {
  source: 'loading',
  reading: WEATHER_TODAY,
  conditions: CURRENT_CONDITIONS,
  days: FIVE_DAY_FORECAST,
  nextDays: NEXT_THREE_DAYS,
  nextDaysCaption: nextDaysCaption(NEXT_THREE_DAYS, null),
  refreshError: null,
};

/** The backend refreshes OpenWeather every few hours; open pages check it again this often. */
const POLL_MS = 5 * 60 * 1000;

let state: WeatherState = SAMPLE;
let inFlight: Promise<void> | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function setState(next: WeatherState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function applyReport(report: WeatherReport) {
  const days = forecastDaysFrom(report).slice(0, FORECAST_DAYS);
  const nextDays = days.slice(1, 4);
  setState({
    source: 'live',
    reading: weatherReadingFrom(report),
    conditions: currentConditionsFrom(report),
    days,
    nextDays,
    nextDaysCaption: nextDaysCaption(nextDays, report),
    refreshError: null,
  });
}

/** Reads the backend's cached snapshot again. */
function loadWeather(): Promise<void> {
  inFlight ??= fetchWeatherReport()
    .then(applyReport)
    .catch(() => {
      // Keep the last live snapshot if there was one; otherwise mark the sample as such.
      if (state.source !== 'live') setState({ ...state, source: 'sample' });
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** The reload button: asks the backend to fetch OpenWeather now (at most every five minutes). */
export async function refreshWeather(): Promise<void> {
  try {
    applyReport(await refreshWeatherReport());
  } catch (error) {
    setState({ ...state, refreshError: error instanceof Error ? error.message : 'Could not refresh the forecast.' });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (state.source !== 'live') {
    void loadWeather();
  }
  if (pollTimer === null) {
    pollTimer = setInterval(() => void loadWeather(), POLL_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };
}

const getSnapshot = () => state;

/**
 * One shared copy of the weather, so the banner and the details panel always agree.
 * The first subscriber starts loading and polling; the last one to unmount stops the polling.
 */
export function useWeather(): WeatherState {
  return useSyncExternalStore(subscribe, getSnapshot);
}

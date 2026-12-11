import { useSyncExternalStore } from 'react';

/**
 * °C / °F choice for the weather details (desktop panel and mobile screen). One shared value, remembered
 * in localStorage, so both toggles and every temperature on the page agree.
 */
type TemperatureUnit = 'C' | 'F';

const KEY = 'temperature-unit';
const listeners = new Set<() => void>();

function read(): TemperatureUnit {
  try {
    return localStorage.getItem(KEY) === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

let unit: TemperatureUnit = read();

export function setTemperatureUnit(next: TemperatureUnit) {
  unit = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts until reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Converts a Celsius reading to the chosen unit, rounded to a whole degree. */
function toUnit(celsius: number, target: TemperatureUnit): number {
  return Math.round(target === 'F' ? (celsius * 9) / 5 + 32 : celsius);
}

/** The chosen unit plus `deg(c)`, which turns a Celsius value into the number to show. */
export function useTemperatureUnit() {
  const current = useSyncExternalStore(subscribe, () => unit, () => 'C' as const);
  return { unit: current, deg: (celsius: number) => toUnit(celsius, current) };
}

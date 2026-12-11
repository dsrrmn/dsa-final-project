/**
 * SINAG weather-linked dispatch safety assessment (Figma 2263:14423): GREEN / ORANGE / RED from the
 * live rainfall and wind. Thresholds follow PAGASA's bands: 7.5 mm/hr is heavy rain and 30 mm/hr
 * torrential; 39 km/h is gale force and 62 km/h tropical-storm force.
 */
export type SafetyLevel = 'green' | 'orange' | 'red';

export interface SafetyLevelMeta {
  /** Pill above the card, e.g. "GREEN (SAFE)". */
  badge: string;
  title: string;
  advice: string;
  /** Outlined tag at the bottom of the card. */
  verdict: string;
}

/** Copy from Figma; the design leaves the badge parentheses open on RED and ORANGE, closed here. */
export const SAFETY_LEVELS: Record<SafetyLevel, SafetyLevelMeta> = {
  green: {
    badge: 'GREEN (SAFE)',
    title: 'GREEN — Safe to Dispatch Barangay Responders',
    advice: 'Weather conditions permit safe ground/boat entry. BDRRMC responders may proceed with standard safety protocols.',
    verdict: 'RESCUE FEASIBLE',
  },
  orange: {
    badge: 'ORANGE (Risky / Gear Required)',
    title: 'ORANGE — Risky / Caution Required (Specialized Gear & Backup)',
    advice:
      'Strong gusts and heavy rain detected. Rescue is still possible ONLY with life vests, throw bags, rescue boat, and buddy-team backup.',
    verdict: 'UNSAFE — HOLD DISPATCH',
  },
  red: {
    badge: 'RED (Unsafe / Abort Local)',
    title: 'RED — ABORT / HOLD LOCAL DISPATCH (Prioritize Responder Survival)',
    advice:
      'Extreme typhoon gusts and flash flood surge make barangay entry life-threatening. Do NOT continue local dispatch — hold responders and escalate to CDRRMO / Coast Guard Heavy SAR.',
    verdict: 'UNSAFE — HOLD DISPATCH',
  },
};

export const HEAVY_RAIN_MM = 7.5;
export const TORRENTIAL_RAIN_MM = 30;
export const GALE_WIND_KPH = 39;
export const STORM_WIND_KPH = 62;

export function safetyLevelFor(rainfallMm: number, windKph: number): SafetyLevel {
  if (rainfallMm >= TORRENTIAL_RAIN_MM || windKph >= STORM_WIND_KPH) return 'red';
  if (rainfallMm >= HEAVY_RAIN_MM || windKph >= GALE_WIND_KPH) return 'orange';
  return 'green';
}

import { useSyncExternalStore } from 'react';
import { DEFAULT_HAZARD_ZONES } from '../data/barangayMap';
import type { DisasterHazardType, HazardLandZone, HazardRiskLevel, LatLng } from '../types/dashboard';
import { sharedStore } from './sharedStore';

/**
 * Shared store for Barangay disaster hazard land zones (Flood, Lahar, Storm Surge, etc.).
 * Seeded with default Barangay 1 zones from the official maps. Admin edits are saved on the server
 * (localStorage keeps an offline copy) and show on admin, public dashboard, evacuation, and mobile maps.
 */
const STORAGE_KEY = 'hazard-zones-v3';
const LEGACY_STORAGE_KEY = 'hazard-zones-v2';
const CHANGE_EVENT = 'hazard-zones-change';
const shared = sharedStore(STORAGE_KEY, CHANGE_EVENT);

let cachedRaw: string | null | undefined;
let cachedSnapshot: readonly HazardLandZone[] = DEFAULT_HAZARD_ZONES;

function isSupportedHazardZone(zone: unknown): zone is HazardLandZone {
  return (
    typeof zone === 'object' &&
    zone !== null &&
    'hazardType' in zone &&
    (zone.hazardType === 'lahar' || zone.hazardType === 'flood' || zone.hazardType === 'storm-surge')
  );
}

function readStored(): { raw: string | null; zones: readonly HazardLandZone[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return { raw, zones: parsed.filter(isSupportedHazardZone) };
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    let customZones: HazardLandZone[] = [];
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as unknown;
      if (Array.isArray(legacyParsed)) {
        customZones = legacyParsed.filter(
          (zone): zone is HazardLandZone => isSupportedHazardZone(zone) && zone.isDefault === false,
        );
      }
    }
    const migrated = [...DEFAULT_HAZARD_ZONES, ...customZones];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return { raw: JSON.stringify(migrated), zones: migrated };
  } catch {
    // Ignore malformed storage or private mode restrictions.
  }
  return { raw: null, zones: DEFAULT_HAZARD_ZONES };
}

function getSnapshot(): readonly HazardLandZone[] {
  const { raw, zones } = readStored();
  if (raw === cachedRaw) {
    return cachedSnapshot;
  }
  cachedRaw = raw;
  cachedSnapshot = zones;
  return cachedSnapshot;
}

function writeZones(zones: readonly HazardLandZone[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(zones));
  } catch {
    // Storage can be unavailable.
  }
  shared.push(zones);
  cachedRaw = undefined;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  const unwatch = shared.watch();
  return () => {
    unwatch();
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export interface NewHazardZoneInput {
  name: string;
  hazardType: DisasterHazardType;
  riskLevel: HazardRiskLevel;
  description: string;
  polygon: readonly LatLng[];
}

export function addHazardZone(input: NewHazardZoneInput): HazardLandZone {
  const current = getSnapshot();
  const created: HazardLandZone = {
    id: `hazard-${input.hazardType}-${Date.now().toString(36)}`,
    name: input.name.trim(),
    hazardType: input.hazardType,
    riskLevel: input.riskLevel,
    description: input.description.trim(),
    polygon: input.polygon,
    active: true,
    isDefault: false,
  };
  writeZones([created, ...current]);
  return created;
}

export function updateHazardZone(
  id: string,
  patch: Partial<Pick<HazardLandZone, 'name' | 'hazardType' | 'riskLevel' | 'description' | 'active'>>,
) {
  const current = getSnapshot();
  writeZones(current.map((zone) => (zone.id === id ? { ...zone, ...patch } : zone)));
}

export function toggleHazardZoneActive(id: string) {
  const current = getSnapshot();
  writeZones(current.map((zone) => (zone.id === id ? { ...zone, active: !zone.active } : zone)));
}

export function deleteHazardZone(id: string) {
  const current = getSnapshot();
  writeZones(current.filter((zone) => zone.id !== id));
}

export function resetDefaultHazardZones() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage error.
  }
  shared.push(null);
  cachedRaw = undefined;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useHazardZones(): readonly HazardLandZone[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_HAZARD_ZONES);
}

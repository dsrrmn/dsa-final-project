import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useEvacuationRouting } from '../../../features/evacuation/useEvacuationRouting';
import { getIncidentReturnTo } from '../../../features/incident-report/IncidentReportLayout';
import { useHazardZones } from '../../../lib/hazardZones';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { MobileEvacuationCenters } from './components/MobileEvacuationCenters';
import { MobileEvacuationMap } from './components/MobileEvacuationMap';

/**
 * Evacuation Plans on mobile: the map on top, the controls and the collapsible centers list underneath.
 * `isolate` keeps the map's own layers (z-index up to 1000) inside this section, so the full-screen menu opens over everything.
 */
export function MobileEvacuationPage() {
  const withBase = useWithBase();
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo ?? getIncidentReturnTo();
  const { centers, selectedId, select, userLocation, setUserLocation, locate, focus } = useEvacuationRouting();
  const hazardZones = useHazardZones();
  const [showHazards, setShowHazards] = useState(true);

  return (
    <section aria-label="Evacuation plans" className="relative isolate flex flex-1 flex-col">
      <div className="relative min-h-72 flex-1">
        <MobileEvacuationMap
          centers={centers}
          selectedId={selectedId}
          onSelect={select}
          userLocation={userLocation}
          focus={focus}
          onPickLocation={setUserLocation}
          hazardZones={hazardZones}
          showHazards={showHazards}
        />
        {returnTo && (
          <Link
            to={returnTo}
            className="absolute top-3 left-3 z-500 flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-[11px] font-bold text-card shadow-soft hover:brightness-110"
          >
            <span aria-hidden="true">←</span> Back to Incident Report
          </Link>
        )}
        <button
          type="button"
          onClick={() => setShowHazards((v) => !v)}
          className={`absolute top-3 right-3 z-500 cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-bold shadow-soft ${
            showHazards ? 'border-danger bg-danger text-white' : 'border-black/20 bg-white text-ink-soft'
          }`}
        >
          Hazards {showHazards ? 'On' : 'Off'}
        </button>
      </div>

      <div className="flex flex-col gap-2.5 rounded-t-slide bg-white px-3.5 pt-3 pb-4 shadow-mobile-sheet">
        <div className="flex justify-between">
          <button
            type="button"
            onClick={locate}
            className="flex h-10 w-mobile-evac-pill cursor-pointer items-center gap-3.5 rounded-xl border border-ink-soft/50 bg-card pl-3.5 text-sm font-bold text-ink-soft"
          >
            <span aria-hidden className="size-3 rounded-full bg-you" />
            Your location
          </button>
          <Link
            to={withBase(hotlinesPath('police'))}
            state={returnTo ? { returnTo } : undefined}
            className="flex h-10 w-mobile-evac-hotlines cursor-pointer items-center justify-center rounded-xl bg-primary text-mobile-priority font-bold text-card shadow-mobile-button hover:brightness-110"
          >
            Emergency Hotlines
          </Link>
        </div>
        <MobileEvacuationCenters centers={centers} selectedId={selectedId} onSelect={select} />
      </div>
    </section>
  );
}

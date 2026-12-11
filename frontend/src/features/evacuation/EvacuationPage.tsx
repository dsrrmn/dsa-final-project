import { Link, useLocation } from 'react-router';
import { PageHeader } from '../../components/PageHeader';
import { useWithBase } from '../../lib/routeBase';
import { hotlinesPath } from '../../routes';
import { EvacuationCenterList } from './components/EvacuationCenterList';
import { EvacuationMap } from './components/EvacuationMap';
import { useEvacuationRouting } from './useEvacuationRouting';

/**
 * Evacuation Plans (flow screen 5). Selecting a center highlights it and pans the map. Centers are ranked by
 * road distance (Dijkstra in the backend) from your location or a point you click on the map.
 */
export function EvacuationPage() {
  const withBase = useWithBase();
  // Set when opened from the Incident Report's "Open Disaster Safeway" button; the draft is saved, so going back restores it.
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo;
  const { centers, selectedId, select, userLocation, setUserLocation, locate, focus } = useEvacuationRouting();

  return (
    <>
      <PageHeader
        title="EVACUATION PLANS"
        subtitle="Evacuation centers, capacity, and planning zones for Barangay 1, Bacacay — find the nearest safe shelter."
      />
      <div className={`relative flex gap-6 pr-16 pb-16 pl-16.25 ${returnTo ? 'pt-14' : 'pt-10'}`}>
        {returnTo && (
          <Link
            to={returnTo}
            className="absolute top-2 left-16.25 flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-card shadow-raised hover:brightness-110"
          >
            <span aria-hidden="true">←</span> Back to Incident Report
          </Link>
        )}
        <EvacuationMap
          centers={centers}
          selectedId={selectedId}
          onSelect={select}
          userLocation={userLocation}
          focus={focus}
          onPickLocation={setUserLocation}
          onLocate={locate}
        />
        <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
          <EvacuationCenterList centers={centers} selectedId={selectedId} onSelect={select} />
          <Link
            to={withBase(hotlinesPath('police'))}
            className="flex h-15 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-card hover:brightness-110"
          >
            Emergency Hotlines
          </Link>
        </div>
      </div>
    </>
  );
}

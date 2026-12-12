import L from 'leaflet';
import { Fragment } from 'react';
import { Marker, Polygon, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import { hazardLayerKey, HAZARD_RISK_META, HAZARD_TYPE_META, SAFE_ZONES } from '../../../data/barangayMap';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { useHazardZones } from '../../../lib/hazardZones';
import type { MapLayerKey } from '../../../types/dashboard';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [45, 40], iconAnchor: [22, 36] });

// Colors come from the .map-zone--* classes in index.css. Pass className to the shape so Leaflet applies it when created.
const SAFE_CLASS = 'map-zone map-zone--safe';

interface ZoneLayersProps {
  visible: Readonly<Record<MapLayerKey, boolean>>;
}

/** Planning area overlays, admin-managed hazard zones, and live evacuation centers. */
export function ZoneLayers({ visible }: ZoneLayersProps) {
  const hazardZones = useHazardZones();
  const evacuationCenters = useEvacuationCenters();

  return (
    <>
      {visible.safe &&
        SAFE_ZONES.map((zone) => (
          <Polygon key={zone.id} positions={[...zone.polygon]} className={SAFE_CLASS}>
            <Tooltip>
              <span className="font-semibold">{zone.name}</span>
              {zone.description && <span className="block text-xs">{zone.description}</span>}
            </Tooltip>
          </Polygon>
        ))}
      {hazardZones
        .filter((zone) => zone.active && visible[hazardLayerKey(zone.hazardType)])
        .map((zone) => {
          const typeMeta = HAZARD_TYPE_META[zone.hazardType];
          const riskMeta = HAZARD_RISK_META[zone.riskLevel];
          return (
            <Polygon key={zone.id} positions={[...zone.polygon]} className={riskMeta.zoneClass}>
              <Tooltip sticky>
                <div className="max-w-56 space-y-0.5">
                  <span className="block text-[11px] font-extrabold uppercase">
                    {typeMeta.label} · {riskMeta.label}
                  </span>
                  <span className="block font-semibold">{zone.name}</span>
                  {zone.description && <span className="block text-xs">{zone.description}</span>}
                </div>
              </Tooltip>
            </Polygon>
          );
        })}
      {visible.evacuation &&
        evacuationCenters.map((center) => (
          <Fragment key={center.id}>
            <Polygon positions={[...center.coveragePolygon]} className="map-evacuation-perimeter" interactive={false} />
            <Marker position={center.position} icon={EVAC_ICON}>
              <Tooltip permanent direction="right" offset={[14, -10]} className="evac-label">
                <span className="font-semibold">{center.name}</span>
                <span className="block text-xs">
                  {center.isFull ? 'FULL' : 'Available'} · {center.evacuees}/{center.capacity} evacuees
                </span>
              </Tooltip>
            </Marker>
          </Fragment>
        ))}
    </>
  );
}

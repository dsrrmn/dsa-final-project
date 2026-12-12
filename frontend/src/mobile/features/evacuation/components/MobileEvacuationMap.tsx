import L from 'leaflet';
import { Fragment, useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet';
import evacMarkerIcon from '../../../../assets/dashboard/evac-marker.png';
import { HAZARD_RISK_META, HAZARD_TYPE_META } from '../../../../data/barangayMap';
import { EVACUATION_MAP_CENTER, EVACUATION_MAP_ZOOM } from '../../../../data/evacuation';
import { ZoneLayers } from '../../../../features/dashboard/map/ZoneLayers';
import { FlyToCenter } from '../../../../features/evacuation/components/FlyToCenter';
import { PickLocationOnClick } from '../../../../features/evacuation/components/PickLocationOnClick';
import '../../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../../lib/map/mapConfig';
import type { EvacuationCenter, HazardLandZone, LatLng } from '../../../../types/dashboard';
import type { RoutedCenter } from '../../../../types/evacuation';

/** Same markers, zones and labels as the desktop evacuation map. */
const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const USER_STYLE = { className: 'map-user' };
const DRAFT_PIN_STYLE = { color: '#1f5fa8', fillColor: '#1f5fa8', fillOpacity: 0.9, weight: 2 };
const DRAFT_VERTEX_STYLE = { color: '#1f5fa8', fillColor: '#ffffff', fillOpacity: 1, weight: 2 };
const ZONES_VISIBLE = {
  safe: true,
  'hazard-lahar': false,
  'hazard-flood': false,
  'hazard-storm-surge': false,
  'hazard-landslide': false,
  'hazard-typhoon': false,
  'hazard-earthquake': false,
  'hazard-fire': false,
  evacuation: false,
} as const;

/** Leaflet only re-measures itself on window resizes. This also re-measures when the map's own box changes (sheet opened or closed). */
function InvalidateOnResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

interface MobileEvacuationMapProps {
  centers: readonly (EvacuationCenter | RoutedCenter)[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userLocation?: LatLng;
  focus?: LatLng | null;
  /** Tapping the map moves "your location" there, like clicking the map on desktop. */
  onPickLocation?: (position: LatLng) => void;
  hazardZones?: readonly HazardLandZone[];
  showHazards?: boolean;
  draftPin?: LatLng | null;
  draftPolygon?: readonly LatLng[];
}

/** Evacuation map. It fills the space above the controls and is never covered by them. */
export function MobileEvacuationMap({
  centers,
  selectedId,
  onSelect,
  userLocation,
  focus = null,
  onPickLocation,
  hazardZones = [],
  showHazards = false,
  draftPin = null,
  draftPolygon = [],
}: MobileEvacuationMapProps) {
  const activeHazards = showHazards ? hazardZones.filter((z) => z.active) : [];

  return (
    <MapContainer
      center={EVACUATION_MAP_CENTER}
      zoom={EVACUATION_MAP_ZOOM}
      zoomControl={false}
      attributionControl={false}
      className="absolute inset-0"
    >
      <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} />
      <ZoneLayers visible={ZONES_VISIBLE} />

      {activeHazards.map((zone) => {
        const typeMeta = HAZARD_TYPE_META[zone.hazardType];
        const riskMeta = HAZARD_RISK_META[zone.riskLevel];
        return (
          <Polygon key={zone.id} positions={[...zone.polygon]} className={riskMeta.zoneClass}>
            <Tooltip sticky>
              <div className="max-w-48 space-y-0.5">
                <div className="text-[11px] font-extrabold uppercase">
                  {typeMeta.label} · {riskMeta.label}
                </div>
                <div className="text-xs font-bold">{zone.name}</div>
                {zone.description && <div className="text-[11px] leading-snug">{zone.description}</div>}
              </div>
            </Tooltip>
          </Polygon>
        );
      })}

      {draftPolygon.length >= 3 && (
        <Polygon positions={[...draftPolygon]} className="map-zone--draft" />
      )}
      {draftPolygon.map((pt, idx) => (
        <CircleMarker key={`${pt[0]}-${pt[1]}-${idx}`} center={pt} radius={5} pathOptions={DRAFT_VERTEX_STYLE} />
      ))}

      {draftPin && (
        <CircleMarker center={draftPin} radius={8} pathOptions={DRAFT_PIN_STYLE}>
          <Tooltip permanent direction="top" offset={[0, -8]}>
            New center pin
          </Tooltip>
        </CircleMarker>
      )}

      {userLocation && (
        <CircleMarker center={userLocation} radius={7} pathOptions={USER_STYLE}>
          <Tooltip>Your location. Tap the map to move it.</Tooltip>
        </CircleMarker>
      )}

      {centers.map((center) => {
        const selected = center.id === selectedId;
        return (
          <Fragment key={center.id}>
            <Polygon positions={[...center.coveragePolygon]} className="map-evacuation-perimeter" interactive={false} />
            <Marker
              position={center.position}
              icon={EVAC_ICON}
              eventHandlers={{ click: () => onSelect(center.id) }}
            >
              <Tooltip
                permanent
                direction="top"
                offset={[0, -30]}
                className={`evac-label ${selected ? 'evac-label--selected' : ''} ${center.isFull ? 'evac-label--full' : ''}`}
              >
                {center.name} {center.isFull ? `(FULL · ${center.evacuees}/${center.capacity})` : `(${center.evacuees}/${center.capacity})`}
              </Tooltip>
            </Marker>
          </Fragment>
        );
      })}
      {onPickLocation && <PickLocationOnClick onPick={onPickLocation} />}
      <FlyToCenter position={focus} />
      <InvalidateOnResize />
    </MapContainer>
  );
}

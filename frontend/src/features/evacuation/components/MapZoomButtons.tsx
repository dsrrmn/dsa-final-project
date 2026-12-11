import type L from 'leaflet';

interface MapZoomButtonsProps {
  map: L.Map | null;
}

/** Map + / - buttons. */
export function MapZoomButtons({ map }: MapZoomButtonsProps) {
  const handleZoomIn = () => map?.zoomIn();
  const handleZoomOut = () => map?.zoomOut();

  const BUTTON = 'flex h-10.5 w-full cursor-pointer items-center justify-center text-card-title font-medium text-ink-soft hover:bg-surface';

  return (
    <div className="absolute right-6 bottom-4 z-500 flex w-10.5 flex-col overflow-hidden rounded-card border border-surface bg-white shadow-float">
      <button type="button" aria-label="Zoom in" onClick={handleZoomIn} className={BUTTON}>
        +
      </button>
      <span aria-hidden className="h-px bg-surface" />
      <button type="button" aria-label="Zoom out" onClick={handleZoomOut} className={BUTTON}>
        −
      </button>
    </div>
  );
}

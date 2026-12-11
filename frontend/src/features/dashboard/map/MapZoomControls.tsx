import { useMap } from 'react-leaflet';
import zoomInIcon from '../../../assets/dashboard/zoom-in.png';
import zoomOutIcon from '../../../assets/dashboard/zoom-out.png';
import locateIcon from '../../../assets/dashboard/locate.png';
import { MAP_CENTER, MAP_ZOOM } from '../../../data/barangayMap';
import type { MapSize } from '../../../types/dashboard';
import { MAP_SIZES } from './mapSizes';

const CONTROL = 'flex cursor-pointer items-center justify-center border border-navy/7 bg-white shadow-control hover:bg-surface';

interface MapZoomControlsProps {
  size: MapSize;
}

/** Zoom in/out and recenter buttons (Figma: Group 80 and Group 81). */
export function MapZoomControls({ size }: MapZoomControlsProps) {
  const map = useMap();
  const classes = MAP_SIZES[size];

  return (
    <div className={`absolute z-500 flex flex-col ${classes.zoomGroup} ${classes.gap}`}>
      <div className={`flex flex-col ${classes.separateZoom ? classes.gap : ''}`}>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => map.zoomIn()}
          className={`${CONTROL} ${classes.separateZoom ? 'rounded-control' : 'rounded-t-control'} ${classes.zoomIn}`}
        >
          <img src={zoomInIcon} alt="" className={classes.zoomInIcon} />
        </button>
        {!classes.separateZoom && <span aria-hidden className="h-px bg-black" />}
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => map.zoomOut()}
          className={`${CONTROL} ${classes.separateZoom ? 'rounded-control' : 'rounded-b-control'} ${classes.zoomOut}`}
        >
          <img src={zoomOutIcon} alt="" className={classes.zoomOutIcon} />
        </button>
      </div>
      <button
        type="button"
        aria-label="Recenter map"
        onClick={() => map.flyTo(MAP_CENTER, MAP_ZOOM)}
        className={`${CONTROL} rounded-control ${classes.locate}`}
      >
        <img src={locateIcon} alt="" className={classes.locateIcon} />
      </button>
    </div>
  );
}

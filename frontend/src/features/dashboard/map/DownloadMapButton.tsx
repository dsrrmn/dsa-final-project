import downloadIcon from '../../../assets/dashboard/download.png';
import type { MapSize } from '../../../types/dashboard';
import { exportMap, type MapFormat } from './exportMap';
import { MAP_SIZES } from './mapSizes';
import { useState, type RefObject } from 'react';

interface DownloadMapButtonProps {
  size: MapSize;
  mapViewRef: RefObject<HTMLDivElement | null>;
}

export function DownloadMapButton({ size, mapViewRef }: DownloadMapButtonProps) {
  const classes = MAP_SIZES[size];
  const [downloading, setDownloading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const downloadMap = async (format: MapFormat) => {
    const mapElement = mapViewRef.current?.querySelector<HTMLElement>('.leaflet-container');
    if (!mapElement) return;

    setDownloading(true);
    setMenuOpen(false);
    try {
      await exportMap(mapElement, format);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'The map could not be downloaded');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`absolute z-500 ${classes.download.split(' ').filter((value) => value.startsWith('right-') || value.startsWith('bottom-')).join(' ')}`}>
      {menuOpen && (
        <div role="menu" aria-label="Download map format" className="absolute right-0 bottom-full mb-2 min-w-40 overflow-hidden rounded-card bg-card py-1 text-left text-subtitle font-semibold text-ink shadow-raised">
          <button type="button" role="menuitem" disabled={downloading} onClick={() => void downloadMap('png')} className="block h-10 w-full cursor-pointer px-4 text-left hover:bg-surface disabled:opacity-50">
            Download as PNG
          </button>
          <button type="button" role="menuitem" disabled={downloading} onClick={() => void downloadMap('pdf')} className="block h-10 w-full cursor-pointer px-4 text-left hover:bg-surface disabled:opacity-50">
            Download as PDF
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        disabled={downloading}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={downloading ? 'Downloading map' : 'Choose map download format'}
        className={`flex cursor-pointer items-center bg-primary font-bold text-white shadow-raised hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${classes.download.replace(/(?:right-\S+|bottom-\S+)/g, '')}`}
      >
        <img src={downloadIcon} alt="" className={classes.downloadIcon} />
        {downloading ? 'Preparing Map…' : 'Download Map'}
      </button>
    </div>
  );
}

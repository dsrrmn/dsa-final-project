import { Link } from 'react-router';
import externalIcon from '../../../assets/dashboard/external-page.svg';
import { Card } from '../../../components/Card';
import { dashboardOverlayPath } from '../../../routes';
import { BarangayMapView } from '../map/BarangayMapView';

interface BarangayMapProps {
  /** Path of the dashboard this card sits on. */
  base: string;
  className?: string;
}

/** Barangay map card with layer selector, zoom controls and an expand link. */
export function BarangayMap({ base, className = '' }: BarangayMapProps) {
  return (
    <Card
      title="Barangay map"
      className={className}
      action={
        <Link to={dashboardOverlayPath(base, 'barangay-map')} aria-label="Open barangay map" className="rounded-control hover:bg-surface">
          <img src={externalIcon} alt="" className="size-5" />
        </Link>
      }
    >
      <BarangayMapView size="compact" />
    </Card>
  );
}

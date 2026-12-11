import { Navigate, useParams } from 'react-router';
import { DISASTER_GUIDES } from '../../data/guides';
import { ROUTES } from '../../routes';
import { DisasterGuidePage } from './DisasterGuidePage';
import { useWithBase } from '../../lib/routeBase';

/** /information-center/:topic — Typhoon, Volcanic, Landslide, Flood, Earthquake or Fire. */
export function InfoGuideRoute() {
  const { topic } = useParams();
  const withBase = useWithBase();
  const guide = DISASTER_GUIDES.find((item) => item.topic === topic);
  if (!guide) return <Navigate to={withBase(ROUTES.infoCenter)} replace />;

  // key resets the phase to BEFORE when switching guides.
  return <DisasterGuidePage key={guide.topic} guide={guide} />;
}

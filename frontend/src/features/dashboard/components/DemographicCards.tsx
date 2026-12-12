import { demographicStats } from '../../../data/demographics';
import { dashboardOverlayPath } from '../../../routes';
import { useDemographics } from '../demographicsStore';
import { DemographicCard } from './DemographicCard';

interface DemographicCardsProps {
  /** Path of the dashboard these cards sit on. */
  base: string;
}

/** Row of five demographic cards. Each opens Main Dashboard - Demographics on its own tab. */
export function DemographicCards({ base }: DemographicCardsProps) {
  const { data } = useDemographics();
  return (
    <div className="grid grid-cols-5 gap-card-gap">
      {demographicStats(data).map((stat) => (
        <DemographicCard key={stat.key} stat={stat} to={`${dashboardOverlayPath(base, 'demographics')}?view=${stat.key}`} />
      ))}
    </div>
  );
}

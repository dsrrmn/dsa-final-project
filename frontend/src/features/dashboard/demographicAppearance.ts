import childrenIcon from '../../assets/dashboard/children.svg';
import populationIcon from '../../assets/dashboard/population.svg';
import pregnantIcon from '../../assets/dashboard/pregnant.svg';
import pwdIcon from '../../assets/dashboard/pwd.svg';
import seniorIcon from '../../assets/dashboard/senior.svg';
import type { DemographicKey } from '../../types/dashboard';

interface DemographicAppearance {
  bg: string;
  /** SVG fill class for the donut slice. */
  fill: string;
  icon: string;
}

/** Color and icon for each demographic group, shared by the cards, tabs, tiles and chart. */
export const DEMOGRAPHIC_APPEARANCE: Record<DemographicKey, DemographicAppearance> = {
  population: { bg: 'bg-navy', fill: 'fill-navy', icon: populationIcon },
  senior: { bg: 'bg-success', fill: 'fill-success', icon: seniorIcon },
  pwd: { bg: 'bg-primary', fill: 'fill-primary', icon: pwdIcon },
  pregnant: { bg: 'bg-danger', fill: 'fill-danger', icon: pregnantIcon },
  children: { bg: 'bg-children', fill: 'fill-children', icon: childrenIcon },
};

import type { DemographicsData } from '../../../../data/demographics';
import type { DemographicKey, PopulationGroup } from '../../../../types/dashboard';
import { DEMOGRAPHIC_APPEARANCE } from '../../demographicAppearance';
import { polar, ringSegment } from './donutGeometry';

interface PopulationDonutProps {
  data: DemographicsData;
  /** Group drawn in full color. 'population' (the overview) draws every group in full color. */
  focus: DemographicKey;
  centerLabel: string;
}

// Chart geometry (Figma: 280px donut, 156px hole). The viewBox leaves room for the labels.
const CX = 210;
const CY = 170;
const OUTER = 140;
const INNER = 78;
const LABEL_RADIUS = 152;

interface Slice {
  group: PopulationGroup;
  start: number;
  end: number;
  mid: number;
}

/** Slice angles for the groups that have anyone in them. */
function slicesFor(data: DemographicsData): Slice[] {
  if (data.totalResidents === 0) return [];
  return data.groups
    .filter((group) => group.count > 0)
    .reduce<Slice[]>((list, group) => {
      const start = list.at(-1)?.end ?? 0;
      // A lone group would be a 360° arc, which SVG draws as nothing; stop just short.
      const end = Math.min(start + (group.count / data.totalResidents) * 360, 359.99);
      return [...list, { group, start, end, mid: (start + end) / 2 }];
    }, []);
}

/** Donut of the barangay population, drawn from the same groups as the numbers. */
export function PopulationDonut({ data, focus, centerLabel }: PopulationDonutProps) {
  const overview = focus === 'population';
  const slices = slicesFor(data);

  const words = centerLabel.toUpperCase().split(' ');
  const lineHeight = 24;
  const firstLineY = CY - ((words.length - 1) * lineHeight) / 2;

  return (
    <svg viewBox="0 0 520 340" className="h-93.5 w-143 shrink-0 overflow-visible" role="img" aria-label="Share of the barangay population">
      {slices.length === 0 && <circle cx={CX} cy={CY} r={(OUTER + INNER) / 2} fill="none" stroke="#e2e8f0" strokeWidth={OUTER - INNER} />}
      {slices.map(({ group, start, end }) => (
        <path
          key={group.key}
          d={ringSegment(CX, CY, OUTER, INNER, start, end)}
          className={`${DEMOGRAPHIC_APPEARANCE[group.key].fill} ${overview || group.key === focus ? '' : 'opacity-25'}`}
        />
      ))}
      <circle cx={CX} cy={CY} r={INNER} className="fill-white" />
      <text className="fill-black text-card-title font-bold" textAnchor="middle" dominantBaseline="central">
        {words.map((word, index) => (
          <tspan key={word} x={CX} y={firstLineY + index * lineHeight}>
            {word}
          </tspan>
        ))}
      </text>
      {slices.map(({ group, mid }) => {
        const point = polar(CX, CY, LABEL_RADIUS, mid);
        const cos = Math.cos((mid * Math.PI) / 180);
        const anchor = cos > 0.2 ? 'start' : cos < -0.2 ? 'end' : 'middle';
        return (
          <text key={group.key} x={point.x} y={point.y} textAnchor={anchor} dominantBaseline="central" className="fill-black text-caption font-bold">
            {group.chartLabel}
          </text>
        );
      })}
    </svg>
  );
}

import type { DemographicsData } from '../../../../data/demographics';
import { DEMOGRAPHIC_APPEARANCE } from '../../../../features/dashboard/demographicAppearance';
import { polar, ringSegment } from '../../../../features/dashboard/components/demographics/donutGeometry';
import type { DemographicKey, PopulationGroup } from '../../../../types/dashboard';

interface MobilePopulationDonutProps {
  /** Barangay totals from the shared demographics store. */
  data: DemographicsData;
  /** Group drawn in full color. 'population' (the overview) draws every group in full color. */
  focus: DemographicKey;
  centerLabel: string;
}

// Mobile geometry (Figma Component 80, about a 286px donut), slightly smaller so side labels fit.
const WIDTH = 380;
const HEIGHT = 360;
const CX = 190;
const CY = 182;
const OUTER = 136;
const INNER = 76;
/** Labels start 8px outside the ring. */
const LABEL_GAP = 8;
const LINE = 14;
/** Rough width of one bold 11px character, to keep labels inside the card. */
const CHAR_WIDTH = 6.4;

/** Slice angles; an empty population draws no slices instead of dividing by zero. */
function slicesFor(data: DemographicsData) {
  if (data.totalResidents === 0) return [];
  return data.groups.reduce<{ group: PopulationGroup; start: number; end: number; mid: number }[]>((list, group) => {
    const start = list.at(-1)?.end ?? 0;
    const end = start + (group.count / data.totalResidents) * 360;
    return [...list, { group, start, end, mid: (start + end) / 2 }];
  }, []);
}

/** Labels beside the ring wrap onto two lines, as in the Figma frame ("Person With / Disabilities"). */
function labelLines(label: string, beside: boolean): string[] {
  const words = label.split(' ');
  if (!beside || words.length < 2) return [label];
  return [words.slice(0, -1).join(' '), words.at(-1) ?? ''];
}

/** Center of a label just outside the ring, pushed out by half its size so it never covers a slice. */
function labelBox(label: string, mid: number) {
  const rad = (mid * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const lines = labelLines(label, Math.abs(cos) > 0.2);
  const half = (Math.max(...lines.map((line) => line.length)) * CHAR_WIDTH) / 2;
  const edge = polar(CX, CY, OUTER + LABEL_GAP, mid);
  const x = edge.x + (Math.abs(cos) > 0.2 ? Math.sign(cos) * half : 0);
  const y = edge.y - (Math.abs(sin) > 0.2 ? (Math.sign(sin) * lines.length * LINE) / 2 : 0);
  return { lines, x: Math.min(Math.max(x, half + 2), WIDTH - half - 2), y: y - ((lines.length - 1) * LINE) / 2 };
}

/** Donut of the barangay population, from the same data and colors as the desktop chart. */
export function MobilePopulationDonut({ data, focus, centerLabel }: MobilePopulationDonutProps) {
  const slices = slicesFor(data);
  const overview = focus === 'population';
  const words = centerLabel.toUpperCase().split(' ');
  const centerLine = 24;
  const firstLineY = CY - ((words.length - 1) * centerLine) / 2;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="Share of the barangay population">
      {slices.map(({ group, start, end }) => (
        <path
          key={group.key}
          d={ringSegment(CX, CY, OUTER, INNER, start, end)}
          className={`${DEMOGRAPHIC_APPEARANCE[group.key].fill} ${overview || group.key === focus ? '' : 'opacity-25'}`}
        />
      ))}
      <circle cx={CX} cy={CY} r={INNER} className="fill-white" />
      <text className="fill-black text-xl font-bold" textAnchor="middle" dominantBaseline="central">
        {words.map((word, index) => (
          <tspan key={word} x={CX} y={firstLineY + index * centerLine}>
            {word}
          </tspan>
        ))}
      </text>
      {slices.map(({ group, mid }) => {
        const { lines, x, y } = labelBox(group.chartLabel, mid);
        return (
          <text key={group.key} textAnchor="middle" dominantBaseline="central" className="fill-black text-layer font-bold">
            {lines.map((line, index) => (
              <tspan key={line} x={x} y={y + index * LINE}>
                {line}
              </tspan>
            ))}
          </text>
        );
      })}
    </svg>
  );
}

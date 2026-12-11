import { TEMP_SCALE } from '../../../../data/forecast';

interface TempRangeBarProps {
  lowC: number;
  highC: number;
}

const span = TEMP_SCALE.maxC - TEMP_SCALE.minC;

/** HIGH / LOW bar: a thin track with the day's range drawn on the shared 24°–34° scale. */
export function TempRangeBar({ lowC, highC }: TempRangeBarProps) {
  // Live temperatures can fall outside the design's scale; keep the bar inside its track.
  const clamp = (value: number) => Math.min(Math.max(value, 0), 100);
  const left = clamp(((lowC - TEMP_SCALE.minC) / span) * 100);
  const width = clamp(((highC - TEMP_SCALE.minC) / span) * 100) - left;
  return (
    <div className="relative h-1.5 w-temp-range shrink-0" aria-hidden="true">
      <div className="absolute inset-x-0 top-0.5 h-0.5 bg-forecast-ink/8" />
      <div className="absolute top-0 h-1.5 rounded-full bg-accent-bar" style={{ left: `${left}%`, width: `${width}%` }} />
    </div>
  );
}

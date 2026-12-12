import heroRainIcon from '../../../../assets/weather/hero-rain.svg';
import mayonPhoto from '../../../../assets/weather/mayon-photo.jpg';
import { useTemperatureUnit } from '../../../../lib/temperatureUnit';
import type { CurrentConditions } from '../../../../types/dashboard';
import { ConditionStat } from './ConditionStat';
import { Eyebrow } from './Eyebrow';
import { UnitToggle } from './UnitToggle';

interface CurrentConditionsPanelProps {
  conditions: CurrentConditions;
  titleId: string;
  /** False while the design's sample numbers are shown because live weather is unavailable. */
  live?: boolean;
}

/** Left column of the weather details panel (Figma 413:917). */
export function CurrentConditionsPanel({ conditions, titleId, live = true }: CurrentConditionsPanelProps) {
  const c = conditions;
  const { deg } = useTemperatureUnit();
  return (
    <section className="relative flex h-full w-conditions shrink-0 flex-col overflow-hidden bg-navy px-10 pt-8 pb-7 text-card">
      <img src={mayonPhoto} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-navy/55 via-navy/50 via-45% to-navy/90" />

      <div className="relative">
        <h2 id={titleId} className="font-heading text-display">
          TODAY
        </h2>
        <p className="mt-0.5 text-caption leading-4.5 text-surface/78">in Barangay 1 (Poblacion), Bacacay, Albay</p>
      </div>

      <div className="relative mt-auto flex flex-col">
        <div className="flex items-center justify-between">
          <Eyebrow tone="light">Current conditions</Eyebrow>
          <UnitToggle />
        </div>
        <p className="mt-3.5 text-label text-surface/72">{c.dateLabel}</p>
        <div className="mt-2.5 flex items-end justify-between">
          <span className="font-display text-temp font-normal tracking-[-0.02em]">{deg(c.temperatureC)}°</span>
          <img src={heroRainIcon} alt="" className="size-23" />
        </div>
        <p className="mt-1.5 font-display text-kpi-value italic">{c.condition}</p>
        <p className="mt-2 text-label whitespace-pre text-surface/75">
          {`Feels like ${deg(c.feelsLikeC)}°   ·   High ${deg(c.highC)}°   ·   Low ${deg(c.lowC)}°`}
        </p>
      </div>

      <div className="relative mt-5.5 flex flex-col border-t border-card/22 pt-3.5">
        <Eyebrow tone="light">Today’s details</Eyebrow>
        <div className="mt-1.5 flex">
          <ConditionStat label="Wind" value={String(c.windKph)} unit="km/h" />
          <ConditionStat label="Humidity" value={String(c.humidityPct)} unit="%" divided />
        </div>
        <div className="flex border-t border-card/12">
          <ConditionStat label="Rain chance" value={String(c.rainChancePct)} unit="% today" />
          <ConditionStat label="UV index" value={String(c.uvIndex ?? '—')} unit="daily max" divided />
        </div>
      </div>

      <footer className="relative mt-4 flex flex-col gap-1.5">
        <p className="flex items-center gap-2.5 text-caption text-surface/85">
          <span className={`size-2 rounded-full ${live ? 'bg-success' : 'bg-warning'}`} />
          {live ? `Latest forecast · conditions as of ${c.updatedAt}` : 'Sample data · live weather unavailable'}
        </p>
        <p className="text-caption text-surface/50">Forecasts can change. It’s important to stay updated.</p>
      </footer>
    </section>
  );
}

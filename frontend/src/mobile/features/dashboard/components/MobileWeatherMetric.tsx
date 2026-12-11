interface MobileWeatherMetricProps {
  label: string;
  value: string;
  unit: string;
}

/** One metric in the weather card grid (Figma Metric / WIND ...). */
export function MobileWeatherMetric({ label, value, unit }: MobileWeatherMetricProps) {
  return (
    <div className="flex h-12 flex-col border-l border-surface/40 pl-3">
      <span className="text-xs font-medium tracking-mobile-metric text-surface uppercase">{label}</span>
      <span className="flex items-baseline gap-1.5">
        <span className="text-2xl font-medium text-card">{value}</span>
        <span className="text-sm text-surface">{unit}</span>
      </span>
    </div>
  );
}

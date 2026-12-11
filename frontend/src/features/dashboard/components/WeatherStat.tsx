interface WeatherStatProps {
  label: string;
  value: string;
  unit: string;
}

export function WeatherStat({ label, value, unit }: WeatherStatProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="type-eyebrow text-surface">{label}</span>
      <span className="flex items-baseline gap-0.5 whitespace-nowrap">
        <span className="type-kpi-value text-card">{value}</span>
        <span className="type-caption text-surface">{unit}</span>
      </span>
    </div>
  );
}

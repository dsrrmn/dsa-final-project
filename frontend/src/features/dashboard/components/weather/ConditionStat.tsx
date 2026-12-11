import { Eyebrow } from './Eyebrow';

interface ConditionStatProps {
  label: string;
  value: string;
  unit: string;
  /** Second column: draws the divider on its left. */
  divided?: boolean;
}

/** One cell of the TODAY'S DETAILS grid. */
export function ConditionStat({ label, value, unit, divided = false }: ConditionStatProps) {
  return (
    <div className={`flex flex-1 flex-col gap-1.5 py-2.5 ${divided ? 'border-l border-card/14 pl-4.5' : ''}`}>
      <Eyebrow tone="light">{label}</Eyebrow>
      <p className="flex items-end gap-1.5 whitespace-nowrap">
        <span className="text-kpi-value leading-none font-medium text-card">{value}</span>
        <span className="text-caption text-surface/65">{unit}</span>
      </p>
    </div>
  );
}

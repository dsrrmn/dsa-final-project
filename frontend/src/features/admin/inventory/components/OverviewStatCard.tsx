import type { OverviewStat } from '../../../../data/admin/inventory';

interface OverviewStatCardProps {
  stat: OverviewStat;
}

/** Inventory overview card: title, count, a colored note and the illustration on the right. */
export function OverviewStatCard({ stat }: OverviewStatCardProps) {
  return (
    <div className="relative h-39.75 rounded-info border-[0.5px] border-black/20 bg-white pt-5 pl-7.75 shadow-control">
      <p className="type-kpi-label text-legend-ink/65">{stat.label}</p>
      <p className="mt-4.5 pl-1.5 text-display leading-none font-semibold text-legend-ink/87 tabular-nums">{stat.value ?? '…'}</p>
      <p className={`mt-5 text-body leading-none font-bold ${stat.noteClass}`}>
        {stat.trendUp && <span aria-hidden>↑ </span>}
        {stat.note}
      </p>
      <img src={stat.illustration} alt="" className={`absolute right-4 bottom-9 ${stat.illustrationClass}`} />
    </div>
  );
}

import type { InventoryStat } from '../../../../data/admin/dashboard';

interface InventoryStatCardProps {
  stat: InventoryStat;
}

/** White inventory summary card (Figma: Total Items / Ready Bundles / Low Stock Alert / Deployed). */
export function InventoryStatCard({ stat }: InventoryStatCardProps) {
  return (
    <div className="flex h-25.75 items-center gap-4 rounded-card border border-black/4 bg-white pr-2 pl-6 text-ink shadow-card">
      <img src={stat.illustration} alt="" className="size-17.5 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        {/* max-w-30 wraps "Ready Bundles" and "Low Stock Alert" onto two lines, as in the design. */}
        <span className="max-w-30 text-kpi-label leading-4.5 font-bold">{stat.label}</span>
        <span className="text-kpi-value leading-stat font-bold tabular-nums">{stat.value}</span>
      </div>
    </div>
  );
}

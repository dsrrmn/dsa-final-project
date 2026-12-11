import { useEffect, useState } from 'react';
import { describeApiError } from '../../../services/api';
import deployedIllustration from '../../../assets/admin/dashboard/deployed.svg';
import lowStockIllustration from '../../../assets/admin/dashboard/low-stock.svg';
import readyBundlesIllustration from '../../../assets/admin/dashboard/ready-bundles.svg';
import totalItemsIllustration from '../../../assets/admin/dashboard/total-items.svg';
import type { StockActivity } from '../../../data/admin/dashboard';
import type { DistributionShare, OverviewStat } from '../../../data/admin/inventory';
import {
  computeStockDistribution,
  fetchInventoryItems,
  fetchInventoryStatValues,
  fetchRecentTransactions,
  fetchRestockQueue,
  restockAlertText,
  toStockActivity,
  unitsById,
} from '../../../services/inventoryApi';
import { LowStockAlert } from '../dashboard/components/LowStockAlert';
import { ActivityCard } from './components/ActivityCard';
import { OverviewHeader } from './components/OverviewHeader';
import { OverviewStatCard } from './components/OverviewStatCard';
import { StockDistributionCard } from './components/StockDistributionCard';

/** Inventory - Dashboard tab, OVERVIEW (Figma 2370:6126): live summary of relief supplies from the Spring Boot API. */
export function InventoryDashboardPage() {
  const [stats, setStats] = useState<OverviewStat[]>([
    {
      key: 'total',
      label: 'Total Items',
      value: null,
      note: 'In catalog',
      noteClass: 'text-trend-up',
      illustration: totalItemsIllustration,
      illustrationClass: 'h-21.75 w-25',
    },
    {
      key: 'ready',
      label: 'Ready Bundles',
      value: null,
      note: 'For deployment',
      noteClass: 'text-ready-ink',
      illustration: readyBundlesIllustration,
      illustrationClass: 'h-17.5 w-22',
    },
    {
      key: 'low-stock',
      label: 'Low Stock Alert',
      value: null,
      note: 'Needs attention',
      noteClass: 'text-attention-ink',
      illustration: lowStockIllustration,
      illustrationClass: 'h-15.5 w-20',
    },
    {
      key: 'stock-units',
      label: 'Total Stock Units',
      value: null,
      note: 'Units on hand',
      noteClass: 'text-deployed-ink',
      illustration: deployedIllustration,
      illustrationClass: 'h-20.5 w-24.25',
    },
  ]);
  const [stockShares, setStockShares] = useState<DistributionShare[]>(() => computeStockDistribution([]));
  const [alert, setAlert] = useState<{ title: string; detail: string }>({
    title: 'All stock levels healthy',
    detail: 'No items are currently below their safety threshold.',
  });
  const [activities, setActivities] = useState<StockActivity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [values, items, transactions, restockQueue] = await Promise.all([
          fetchInventoryStatValues(),
          fetchInventoryItems(),
          fetchRecentTransactions(),
          fetchRestockQueue(),
        ]);
        if (!active) return;

        setStats((prev) => prev.map((card) => ({ ...card, value: values[card.key] })));

        setStockShares(computeStockDistribution(items));

        // One entry per product, judged on its total across all supplies and brands.
        setAlert(restockAlertText(restockQueue));

        const units = unitsById(items);
        // The four latest movements, two per row.
        setActivities(transactions.slice(0, 4).map((tx) => toStockActivity(tx, units)));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(describeApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <OverviewHeader />
      <div className="flex flex-col page-canvas">

        {error && (
          <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
            Could not load the latest numbers: {error}
          </div>
        )}

        <div className="mt-6.5 grid grid-cols-4 gap-2.25">
          {stats.map((stat) => (
            <OverviewStatCard key={stat.key} stat={stat} />
          ))}
        </div>

        <div className="mt-11">
          <StockDistributionCard categories={stockShares} />
        </div>

        <section className="mt-6 flex flex-col">
          <h2 className="text-card-title leading-none font-bold text-legend-ink/65">LIVE ACTIVITY</h2>
          <p className="mt-2 pl-5 text-label font-semibold text-legend-ink/76">Urgent Alerts &amp; Recent Stock Logs</p>
          <div className="mt-3.5">
            <LowStockAlert title={alert.title} detail={alert.detail} size="inventory" />
          </div>
          {activities.length === 0 ? (
            <p className="mt-6 text-subtitle font-medium text-legend-ink/60">{loading ? 'Loading recent stock movement...' : 'No stock transactions recorded yet.'}</p>
          ) : (
            <div className="mt-8.5 grid grid-cols-[581fr_572fr] gap-4.5 pb-6">
              {activities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

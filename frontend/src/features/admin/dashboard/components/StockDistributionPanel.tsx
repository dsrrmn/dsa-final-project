import { useEffect, useState } from 'react';
import { Card } from '../../../../components/Card';
import type { StockActivity } from '../../../../data/admin/dashboard';
import type { DistributionShare } from '../../../../data/admin/inventory';
import {
  computeStockDistribution,
  fetchInventoryItems,
  fetchRecentTransactions,
  fetchRestockQueue,
  restockAlertText,
  toStockActivity,
  unitsById,
} from '../../../../services/inventoryApi';
import { ActivityRow } from './ActivityRow';
import { LowStockAlert } from './LowStockAlert';
import { StockLevelBar } from './StockLevelBar';

/** Stock Distribution panel: live units on hand by category, the restock alert and the latest stock movements. */
export function StockDistributionPanel() {
  const [shares, setShares] = useState<DistributionShare[]>(() => computeStockDistribution([]));
  const [alert, setAlert] = useState({
    title: 'All stock levels healthy',
    detail: 'No items are currently below their safety threshold.',
  });
  const [activities, setActivities] = useState<StockActivity[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchInventoryItems(), fetchRecentTransactions(), fetchRestockQueue()])
      .then(([items, transactions, restockQueue]) => {
        if (!active) return;
        setShares(computeStockDistribution(items));
        setAlert(restockAlertText(restockQueue));
        const units = unitsById(items);
        setActivities(transactions.slice(0, 2).map((tx) => toStockActivity(tx, units)));
      })
      .catch(() => {
        // Backend unreachable: keep the empty panel.
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card title="Stock distribution" variant="admin" className="h-full bg-white" bodyClassName="flex flex-col px-7.75 pt-6">
      <h3 className="text-card-title leading-4.5 font-semibold text-ink">Stock Levels by Category</h3>
      <div className="mt-5 px-3.25">
        <StockLevelBar categories={shares} />
      </div>

      <h3 className="mt-6 text-card-title leading-4.5 font-semibold text-ink">Live Activity</h3>
      <div className="mt-4 flex flex-col gap-3 px-3.25">
        <LowStockAlert title={alert.title} detail={alert.detail} />
        {activities.length === 0 ? (
          <p className="text-subtitle font-medium text-legend-ink/60">No stock transactions recorded yet.</p>
        ) : (
          activities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)
        )}
      </div>
    </Card>
  );
}

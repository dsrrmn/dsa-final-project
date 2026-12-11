import { useEffect, useState } from 'react';
import type { StockActivity } from '../../../data/admin/dashboard';
import {
  fetchAllTransactions,
  fetchInventoryItems,
  toStockActivity,
  unitsById,
} from '../../../services/inventoryApi';
import { LowStockAlert } from '../../admin/dashboard/components/LowStockAlert';
import { ActivityCard } from '../../admin/inventory/components/ActivityCard';
import { LogHeader } from '../../admin/inventory/components/LogHeader';

/** Inventory - Log tab, Stock movement (Figma 2370:6406): every stock transaction from the Spring Boot API. */
export function MayorInventoryLogPage() {
  const [logs, setLogs] = useState<StockActivity[]>([]);
  const [alert, setAlert] = useState<{ title: string; detail: string }>({
    title: 'All stock levels healthy',
    detail: 'No items are currently below their safety threshold.',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [transactions, items] = await Promise.all([
          fetchAllTransactions(),
          fetchInventoryItems(),
        ]);
        if (!active) return;

        const units = unitsById(items);
        setLogs(transactions.map((tx) => toStockActivity(tx, units)));
        const lowItems = items.filter(
          (i) => i.status === 'LOW_STOCK' || i.status === 'RESTOCK_NEEDED' || i.status === 'OUT_OF_STOCK',
        );
        if (lowItems.length > 0) {
          const names = lowItems.slice(0, 3).map((i) => i.name).join(', ');
          setAlert({
            title: `${lowItems.length} item${lowItems.length === 1 ? ' is' : 's are'} running low`,
            detail: `${names}${lowItems.length > 3 ? ` and ${lowItems.length - 3} more` : ''} require immediate restocking.`,
          });
        }
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load transaction logs');
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <LogHeader />
      <div className="flex flex-col page-canvas">
        {error && (
          <div className="mb-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
            {error}
          </div>
        )}
        <div>
          <LowStockAlert title={alert.title} detail={alert.detail} size="log" />
        </div>
        {logs.length === 0 ? (
          <p className="mt-10 text-subtitle font-medium text-legend-ink/60">No stock transactions recorded yet.</p>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-y-4 pl-0.5">
            {logs.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} size="log" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { INVENTORY_STATS, type InventoryStat } from '../../../data/admin/dashboard';
import { fetchInventoryStatValues } from '../../../services/inventoryApi';

/** Admin Dashboard inventory cards with live numbers (0 until loaded or if the backend is unreachable). */
export function useInventoryStats(): readonly InventoryStat[] {
  const [stats, setStats] = useState<readonly InventoryStat[]>(INVENTORY_STATS);

  useEffect(() => {
    let active = true;
    fetchInventoryStatValues()
      .then((values) => {
        if (active) setStats(INVENTORY_STATS.map((stat) => ({ ...stat, value: values[stat.key] })));
      })
      .catch(() => {
        // Keep the zeros.
      });
    return () => {
      active = false;
    };
  }, []);

  return stats;
}

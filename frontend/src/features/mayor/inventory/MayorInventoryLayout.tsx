import { Outlet } from 'react-router';

/** Shared frame of every Inventory page: a white canvas under the Mayor top bar. */
export function MayorInventoryLayout() {
  return (
    <div className="min-h-full bg-white">
      <Outlet />
    </div>
  );
}

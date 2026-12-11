import { Outlet } from 'react-router';
import { ToastProvider } from './toast/ToastProvider';

/** Shared frame of every Inventory page: a white canvas under the admin top bar. */
export function InventoryLayout() {
  return (
    <div className="min-h-full bg-white">
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </div>
  );
}

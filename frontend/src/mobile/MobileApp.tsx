import { SyncedRouterProvider } from '../components/SyncedRouterProvider';
import { createMobileRouter } from './mobileRouter';

let mobileRouter: ReturnType<typeof createMobileRouter> | undefined;

/** Created on first use, so desktop-only visits never build the mobile router. */
const getMobileRouter = () => (mobileRouter ??= createMobileRouter());

/** Mobile view entry, shown below 768px wide. */
export function MobileApp() {
  return <SyncedRouterProvider router={getMobileRouter()} />;
}

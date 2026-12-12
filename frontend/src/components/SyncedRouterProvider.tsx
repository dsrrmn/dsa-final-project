import { useEffect, useState } from 'react';
import { RouterProvider, type createBrowserRouter } from 'react-router';

type BrowserRouter = ReturnType<typeof createBrowserRouter>;

const windowUrl = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

const routerUrl = (router: BrowserRouter) => {
  const { pathname, search, hash } = router.state.location;
  return `${pathname}${search}${hash}`;
};

interface SyncedRouterProviderProps {
  router: BrowserRouter;
}

/**
 * The desktop and mobile views each have their own router. A router that was hidden while
 * the other view navigated still holds the old page, so before showing it, move it to the
 * URL in the address bar. Rendering it first would run the old page's redirects.
 */
export function SyncedRouterProvider({ router }: SyncedRouterProviderProps) {
  const [ready, setReady] = useState(() => routerUrl(router) === windowUrl());

  useEffect(() => {
    if (ready) return;
    let live = true;
    void router.navigate(windowUrl(), { replace: true }).then(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, [router, ready]);

  return ready ? <RouterProvider router={router} /> : null;
}

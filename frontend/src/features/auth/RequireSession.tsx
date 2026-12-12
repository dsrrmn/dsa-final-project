import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { ROUTES } from '../../routes';
import type { UserRole } from '../../services/auth';
import { signedOutDestination, useSession } from './session';

/**
 * Wraps the logged-in layouts (/admin and /mayor). Without a session it opens Sign In and comes back
 * here afterwards; right after Log out it goes to the public Home page instead.
 */
export function RequireSession({ children, roles }: { children: ReactNode; roles?: readonly UserRole[] }) {
  const session = useSession();
  const location = useLocation();
  if (session) {
    if (roles && session.role && !roles.includes(session.role)) {
      return <Navigate to={ROUTES.dashboard} replace />;
    }
    return children;
  }
  if (signedOutDestination() === 'home') return <Navigate to={ROUTES.dashboard} replace />;
  return <Navigate to={ROUTES.signIn} replace state={{ from: location.pathname + location.search }} />;
}

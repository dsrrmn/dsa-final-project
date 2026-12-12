import { useEffect, useState } from 'react';
import { SPONSORS, type Sponsor } from '../../data/queue';
import { fetchSponsors } from '../../services/sponsors';

/**
 * Sponsors from the backend (GET /api/sponsors), as edited in the admin Manage Sponsors.
 * Shows the built-in list while loading and if the backend can't be reached.
 * Once loaded, the real list is used even if it's empty (an admin removed every sponsor).
 */
export function useSponsors(): readonly Sponsor[] {
  const [sponsors, setSponsors] = useState<readonly Sponsor[]>(SPONSORS);

  useEffect(() => {
    const controller = new AbortController();
    fetchSponsors(controller.signal)
      .then((list) => {
        setSponsors(list);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('Could not load sponsors from the backend; showing the built-in list.', error);
      });
    return () => controller.abort();
  }, []);

  return sponsors;
}

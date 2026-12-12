import { useState } from 'react';
import { Link } from 'react-router';
import { HOTLINE_TABS } from '../../../../data/dashboard';
import { useDisasterHotline } from '../../../../features/hotlines/useHotlines';
import { hotlinesPath } from '../../../../routes';
import type { HotlineCategory } from '../../../../types/dashboard';
import { chipClass } from './chipStyles';
import { MobileHotlineItem } from './MobileHotlineItem';

/**
 * Disaster hotline chips (Figma Filter chips, scrolls sideways). Flood / Fire / Crime / Rescue
 * switch the hotline below as local state; More opens Hotlines - POLICE, like desktop.
 */
export function MobileDisasterHotlines() {
  const [category, setCategory] = useState<HotlineCategory>('flood');
  const hotline = useDisasterHotline(category);

  return (
    <>
      <div role="group" aria-label="Disaster hotlines" className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
        {HOTLINE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setCategory(tab.key)}
            aria-pressed={tab.key === category}
            className={chipClass(tab.key === category)}
          >
            {tab.label}
          </button>
        ))}
        <Link to={hotlinesPath('police')} className={chipClass(false)}>
          More
        </Link>
      </div>
      <div className="mt-2">
        {hotline && <MobileHotlineItem hotline={hotline} tone="light" />}
      </div>
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router';
import { HotlineRow } from '../../../components/HotlineRow';
import { TAB_LINK_CLASS, Tabs } from '../../../components/Tabs';
import { HOTLINE_TABS } from '../../../data/dashboard';
import { hotlinesPath } from '../../../routes';
import type { HotlineCategory } from '../../../types/dashboard';
import { useDisasterHotline } from '../../hotlines/useHotlines';

/** Disaster hotline tabs. Flood/Fire/Crime/Rescue are local state; More opens Hotlines - POLICE. */
export function DisasterHotlineTabs() {
  const [category, setCategory] = useState<HotlineCategory>('flood');
  const hotline = useDisasterHotline(category);

  return (
    <div className="flex flex-col gap-1.25">
      <Tabs
        label="Disaster hotlines"
        items={HOTLINE_TABS}
        active={category}
        onChange={setCategory}
        trailing={
          <Link to={hotlinesPath('police')} className={TAB_LINK_CLASS}>
            More
          </Link>
        }
      />
      {hotline && <HotlineRow hotline={hotline} tone="inset" />}
    </div>
  );
}

import { Link, useMatch } from 'react-router';
import { INFO_TABS } from '../../../../data/informationCenter';
import { ROUTES, infoGuidePath } from '../../../../routes';
import type { InfoTabKey } from '../../../../types/infoCenter';
import { useWithBase } from '../../../../lib/routeBase';

const tabPath = (key: InfoTabKey) => (key === 'home' ? ROUTES.infoCenter : infoGuidePath(key));

/** Info Center Tabs (Figma 1661:14677): Home plus the six guides, scrolling sideways. Same icons as desktop. */
export function MobileInfoTabs() {
  const withBase = useWithBase();
  const topic = useMatch(withBase(`${ROUTES.infoCenter}/:topic`))?.params.topic;
  const currentKey = INFO_TABS.find((tab) => tab.key === topic)?.key ?? 'home';

  return (
    <nav
      aria-label="Information Center"
      className="flex h-mobile-info-tabs shrink-0 items-center gap-1 overflow-x-auto border-b border-mobile-tab-border bg-white px-2.25 [scrollbar-width:none]"
    >
      {INFO_TABS.map((tab) => {
        const current = tab.key === currentKey;
        return (
          <Link
            key={tab.key}
            to={withBase(tabPath(tab.key))}
            aria-current={current ? 'page' : undefined}
            className={`flex h-mobile-info-tab-h w-mobile-info-tab-w shrink-0 flex-col items-center justify-center gap-0.75 rounded-card text-mobile-info-tab leading-[normal] ${
              current ? 'bg-mobile-tab-active font-bold text-navy' : 'font-medium text-mobile-tab-text'
            }`}
          >
            <img src={tab.icon} alt="" className="size-5.25 object-contain" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

import { DEMOGRAPHIC_APPEARANCE } from '../../../../features/dashboard/demographicAppearance';
import type { DemographicView } from '../../../../types/dashboard';

interface MobilePopulationTabProps {
  view: DemographicView;
  active: boolean;
  onSelect: () => void;
}

/** One of the five colored group buttons (Figma Done Button in Component 80). Desktop icons, unchanged. */
export function MobilePopulationTab({ view, active, onSelect }: MobilePopulationTabProps) {
  const look = DEMOGRAPHIC_APPEARANCE[view.key];
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`flex h-12 cursor-pointer items-center gap-3 rounded-search pr-3 pl-4 text-left text-caption leading-tight font-bold text-white shadow-card ${look.bg}`}
    >
      <img src={look.icon} alt="" className="h-9 w-12 shrink-0 object-contain" />
      {view.tabLabel}
    </button>
  );
}

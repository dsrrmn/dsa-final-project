import chevronDown from '../assets/chevron-down.svg';
import { NavIndicator } from './NavIndicator';

interface MobileNavRowContentProps {
  label: string;
  icon: string;
  iconClass: string;
  active: boolean;
  /** Dropdown rows show a chevron: down when closed, up when open. */
  expanded?: boolean;
}

/** Indicator, icon, label and optional chevron of a top-level menu row. */
export function MobileNavRowContent({ label, icon, iconClass, active, expanded }: MobileNavRowContentProps) {
  return (
    <>
      <NavIndicator active={active} />
      <span className="ml-1.5 flex size-mobile-nav-icon shrink-0 items-center justify-center">
        <img src={icon} alt="" className={`max-w-none ${iconClass}`} />
      </span>
      <span className="ml-2.5 min-w-0 flex-1 font-sans text-mobile-nav font-medium">{label}</span>
      {expanded !== undefined && (
        <img
          src={chevronDown}
          alt=""
          className={`size-7.5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      )}
    </>
  );
}

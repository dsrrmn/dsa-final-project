import { HamburgerIcon } from './HamburgerIcon';
import { MobileBrand } from './MobileBrand';

interface MobileNavBarProps {
  onOpenMenu: () => void;
}

/** Top app bar shown on every mobile screen (Figma Nav Bar 1713:11127). */
export function MobileNavBar({ onOpenMenu }: MobileNavBarProps) {
  return (
    <header className="sticky top-0 z-40 h-mobile-bar shrink-0 bg-navy">
      <MobileBrand />
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-haspopup="dialog"
        className="absolute inset-y-0 right-4 flex cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-white"
      >
        <HamburgerIcon />
      </button>
    </header>
  );
}

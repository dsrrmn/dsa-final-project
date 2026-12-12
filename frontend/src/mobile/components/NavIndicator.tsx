interface NavIndicatorProps {
  active: boolean;
  /** Sub rows use the shorter 22px bar. */
  size?: 'row' | 'sub';
}

/**
 * Blue bar on the left of the active row (Figma Nav Item, Active Indicator).
 * Inactive rows keep it in layout at 0% opacity so the label never shifts.
 */
export function NavIndicator({ active, size = 'row' }: NavIndicatorProps) {
  return (
    <span
      aria-hidden
      className={`w-0.5 shrink-0 rounded-[1px] bg-nav-indicator ${size === 'row' ? 'h-6.25' : 'h-5.5'} ${active ? '' : 'opacity-0'}`}
    />
  );
}

/** Shared row classes for the mobile menu (Figma Nav Item 1710:14613). */
export const NAV_ROW =
  'flex h-mobile-nav-row w-full shrink-0 cursor-pointer items-center pr-1.25 pl-mobile-nav-x text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white';

export const NAV_SUB_ROW =
  'flex h-mobile-nav-sub w-full shrink-0 items-center pr-1.25 pl-mobile-nav-sub-x focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white';

/** Active rows get the light wash and a white label; others use the soft grey label. */
export const rowState = (active: boolean) => (active ? 'bg-mobile-nav-active text-white' : 'text-surface');

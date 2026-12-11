/** Three-bar menu icon from the Figma Nav Bar (Menu, 1713:11131). */
export function HamburgerIcon() {
  return (
    <span aria-hidden className="flex flex-col gap-[5px]">
      <span className="h-[4.6px] w-mobile-menu-bar rounded-[5px] bg-panel-grey" />
      <span className="h-[4.6px] w-mobile-menu-bar rounded-[5px] bg-panel-grey" />
      <span className="h-[4.6px] w-mobile-menu-bar rounded-[5px] bg-panel-grey" />
    </span>
  );
}

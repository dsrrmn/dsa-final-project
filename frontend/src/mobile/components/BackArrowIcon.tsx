/**
 * Left arrow of the round back buttons (Figma ui/arrow-left). Drawn inline so it takes the
 * button's text color; the desktop app has no matching arrow asset.
 */
export function BackArrowIcon() {
  return (
    <svg aria-hidden viewBox="0 0 18 18" fill="none" className="size-4.5">
      <path d="M15 9H3.5M8.5 4L3.5 9L8.5 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

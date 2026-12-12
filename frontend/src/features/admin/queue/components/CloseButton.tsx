/**
 * Grey "Close" button of the Household Details and documents popups (Figma 1884:9519).
 * `className` sets the width, so it can match the button beside it (default 90px).
 */
export function PopupCloseButton({ onClick, className = 'w-22.5' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-9.75 ${className} cursor-pointer items-center justify-center rounded-lg border border-aq-close-border bg-aq-close text-body text-aq-close-ink transition hover:bg-aq-menu-hover`}
    >
      Close
    </button>
  );
}

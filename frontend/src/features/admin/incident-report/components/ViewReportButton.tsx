/** Dark "View Report" button at the bottom right of an admin ticket card (Figma 2263:14302). */
export function ViewReportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 w-35.25 cursor-pointer items-center justify-center rounded-control bg-ink text-body font-bold text-white transition hover:bg-navy"
    >
      View Report
    </button>
  );
}

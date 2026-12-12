/** The barangay SINAG serves, shown beside the wordmark in every nav bar. */
export const BARANGAY_NAME = 'Brgy. 1 Bacacay';

interface BarangayLabelProps {
  /** Smaller text and tighter divider for the mobile bar. */
  compact?: boolean;
}

/**
 * Thin divider then "Brgy. 1 Bacacay" in muted white, placed right after the SINAG wordmark.
 * Kept small and faded so it reads as part of the brand, not as another nav link.
 *
 * The label is never cut off with an ellipsis: when the bar is too narrow (a 375px phone with the
 * Log in button), the divider and label wrap onto a hidden second line, so the whole label drops out
 * and SINAG stays as it was. The zero-width first child is what lets the label wrap away.
 */
export function BarangayLabel({ compact = false }: BarangayLabelProps) {
  const height = compact ? 'h-5' : 'h-5.5';
  return (
    <span className={`flex min-w-0 flex-wrap overflow-hidden ${height}`}>
      <span aria-hidden className={`w-0 ${height}`} />
      <span className={`flex shrink-0 items-center ${height}`}>
        <span aria-hidden className={`h-full w-px bg-white/30 ${compact ? 'mx-2' : 'mx-3'}`} />
        <span
          className={`font-sans font-normal tracking-[0.01em] whitespace-nowrap text-white/70 ${compact ? 'text-xs' : 'text-[13px]'}`}
        >
          {BARANGAY_NAME}
        </span>
      </span>
    </span>
  );
}

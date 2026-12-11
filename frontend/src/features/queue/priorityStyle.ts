/**
 * Colors of the priority pill, used by the queue list, Now Serving and the reference search.
 *   High   -> red
 *   Medium -> yellow-orange (dark text, so it stays readable on the light color)
 *   Low    -> blue ("Neutral" in the list)
 * Accepts the backend value (HIGH / MEDIUM / LOW) or the label shown (High / Medium / Neutral).
 */
export function priorityPillClass(priority: string | null | undefined): string {
  switch ((priority ?? '').trim().toUpperCase()) {
    case 'HIGH':
      return 'bg-[#c62828] text-white';
    case 'MEDIUM':
      return 'bg-warning text-navy';
    default:
      return 'bg-primary text-white';
  }
}

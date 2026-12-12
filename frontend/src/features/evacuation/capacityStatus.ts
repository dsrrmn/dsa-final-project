import type { CenterPlan } from '../../types/evacuation';

export type CapacityLevel = 'full' | 'near' | 'open';

/** Classes for the badge pill, its text and the progress bar fill at each level (Figma 2206:7151, 2206:7195, 2245:7206). */
export const CAPACITY_STYLES: Record<CapacityLevel, { pill: string; ink: string; bar: string }> = {
  full: { pill: 'bg-capacity-full-pill/50', ink: 'text-capacity-full-ink', bar: 'bg-capacity-full' },
  near: { pill: 'bg-capacity-near/50', ink: 'text-capacity-near-ink', bar: 'bg-capacity-near' },
  open: { pill: 'bg-capacity-open-pill/50', ink: 'text-capacity-open', bar: 'bg-capacity-open' },
};

/** Occupancy as a whole percent, the level it falls in, and the badge text. */
export function capacityStatus(plan: CenterPlan): { percent: number; level: CapacityLevel; label: string } {
  const percent = plan.capacity > 0 ? Math.round((plan.evacuees / plan.capacity) * 100) : 0;
  // An admin can mark a center Full before it reaches capacity (Admin Evacuation Plans).
  if (plan.isFull === true || (plan.isFull === undefined && percent >= 100)) return { percent, level: 'full', label: 'FULL' };
  if (percent >= 75 && plan.isFull !== false) return { percent, level: 'near', label: `NEAR CAPACITY (${percent}%)` };
  return { percent, level: 'open', label: 'AVAILABLE' };
}

/** Incident type label and color, shared by the chip and the collapsed bar. */
export const INCIDENT_TYPE: Record<string, { label: string; bg: string }> = {
  crime: { label: 'Crime', bg: 'bg-success' },
  fire: { label: 'Fire', bg: 'bg-exit' },
  flooding: { label: 'Flooding', bg: 'bg-primary' },
  medical: { label: 'Medical', bg: 'bg-warning' },
  rescue: { label: 'Rescue', bg: 'bg-primary' },
  utility: { label: 'Utility', bg: 'bg-ink-soft' },
  other: { label: 'Other', bg: 'bg-ink-soft' },
};

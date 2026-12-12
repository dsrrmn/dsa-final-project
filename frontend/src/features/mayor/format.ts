/** Thousands separators, as in the design ("1,846"). */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

/** Served-bar fill: red when nobody has been served, amber under half, teal otherwise. */
export function servedFill(served: number, registered: number): string {
  if (served <= 0) return 'bg-mayor-critical';
  return served / registered < 0.5 ? 'bg-mayor-warning' : 'bg-mayor-served';
}

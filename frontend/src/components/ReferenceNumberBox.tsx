interface ReferenceNumberBoxProps {
  label: string;
  value: string;
  /** "lg": the 25% larger Queue Submitted popup. */
  size?: 'md' | 'lg';
}

const SIZES = {
  md: { box: 'h-24.75 gap-1.5', label: 'text-caption', value: 'text-page-title' },
  lg: { box: 'h-31 gap-2', label: 'text-body', value: 'text-display' },
} as const;

/** Grey box with a small caption and a large blue number. */
export function ReferenceNumberBox({ label, value, size = 'md' }: ReferenceNumberBoxProps) {
  const styles = SIZES[size];
  return (
    <div className={`flex flex-col items-center justify-center rounded-box ${styles.box} border border-panel-grey bg-card/72 font-display`}>
      <span className={`text-navy ${styles.label}`}>{label}</span>
      <span className={`text-primary ${styles.value}`}>{value}</span>
    </div>
  );
}

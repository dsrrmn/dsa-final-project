import type { ReactNode } from 'react';

interface CheckboxProps {
  id: string;
  checked: boolean;
  /** Leave out for a static checkbox that only shows its state (incident report step 01). */
  onChange?: (checked: boolean) => void;
  /** "md" is the form checkbox; "sm" is the compact checklist box; "fill" is the Queue request box (fills blue, no tick). */
  size?: 'md' | 'sm' | 'fill';
  children: ReactNode;
}

const SIZE = {
  md: {
    label: 'gap-3',
    slot: 'size-8.75',
    box: 'size-full rounded-control border border-field-border checked:border-primary checked:bg-primary',
    tick: 'inset-1.5 stroke-3',
    text: 'text-body text-placeholder',
  },
  sm: {
    label: 'gap-0',
    slot: 'size-6 items-center justify-center',
    box: 'size-3.5 rounded-xs border-2 border-ink checked:bg-ink',
    tick: 'inset-1.25 stroke-4',
    text: 'text-caption leading-4.5 text-ink',
  },
  fill: {
    label: 'gap-2.75',
    slot: 'h-6.5 w-7.5',
    box: 'size-full rounded-control border border-field-border checked:border-primary checked:bg-primary',
    tick: '',
    text: 'text-body text-black',
  },
} as const;

/** Square checkbox with a label to its right. */
export function Checkbox({ id, checked, onChange, size = 'md', children }: CheckboxProps) {
  const styles = SIZE[size];
  return (
    <label htmlFor={id} className={`flex items-center ${onChange ? 'cursor-pointer' : ''} ${styles.label}`}>
      <span className={`relative flex shrink-0 ${styles.slot}`}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          readOnly={!onChange}
          disabled={!onChange}
          onChange={(event) => onChange?.(event.target.checked)}
          className={`peer appearance-none enabled:cursor-pointer bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${styles.box}`}
        />
        {styles.tick && (
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`pointer-events-none absolute hidden fill-none stroke-white peer-checked:block ${styles.tick}`}
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={styles.text}>{children}</span>
    </label>
  );
}

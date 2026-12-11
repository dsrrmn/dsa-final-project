import type { ReactNode } from 'react';

/** Grey rounded pill for small metadata, such as "Submitted: Today, 08:56 PM". */
export function MetaPill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`flex h-7.75 items-center rounded-pill bg-review-meta px-4 text-body leading-normal font-bold ${className}`}>
      {children}
    </span>
  );
}

import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: ReactNode;
  /** Optional element at the right end of the band. */
  aside?: ReactNode;
}

/**
 * White page header band under the top nav (Figma 2066:18632).
 * Standard: min-height 96px, 20px vertical padding and the shared 48px outer edge.
 */
export function PageHeader({ title, subtitle, aside }: PageHeaderProps) {
  return (
    <header className="flex min-h-page-header shrink-0 items-center justify-between gap-section border-b border-page-rule bg-white py-page-header-y page-gutter">
      <div className="flex flex-col gap-1">
        <h1 className="type-page-title">{title}</h1>
        <p className="type-subtitle">{subtitle}</p>
      </div>
      {aside}
    </header>
  );
}

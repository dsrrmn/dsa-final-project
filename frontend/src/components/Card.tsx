import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  /** Icon shown before the title. */
  icon?: ReactNode;
  /** Element shown at the right of the header, such as an icon link. */
  action?: ReactNode;
  /**
   * "dashboard" is the light Main Dashboard panel; "info" is the white Information Center panel;
   * "admin" is the Admin Dashboard panel (pass the background in className).
   * "mobile" is the mobile dashboard panel (48px header, 16px padding).
   */
  variant?: 'dashboard' | 'info' | 'admin' | 'mobile';
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

const VARIANT = {
  dashboard: {
    section: 'rounded-card border border-black/4 bg-card shadow-card',
    header: 'h-panel-header border-navy px-card',
    title: '',
  },
  info: {
    section: 'rounded-info bg-white shadow-raised',
    header: 'h-12.25 border-ink/30 px-card',
    title: '',
  },
  admin: {
    section: 'rounded-card border border-black/4 shadow-card',
    header: 'h-13.5 border-navy px-card',
    title: '',
  },
  mobile: {
    section: 'rounded-card border border-black/4 bg-card shadow-card',
    header: 'h-12 border-navy px-card-mobile',
    title: '',
  },
} as const;

/** Panel with an uppercase section header (standard 13px Inter) and a divider under the header. */
export function Card({ title, icon, action, variant = 'dashboard', className = '', bodyClassName = '', children }: CardProps) {
  const styles = VARIANT[variant];
  return (
    <section className={`flex flex-col overflow-hidden ${styles.section} ${className}`}>
      <header className={`flex shrink-0 items-center justify-between border-b ${styles.header}`}>
        <div className="flex items-center gap-3.5">
          {icon}
          <h2 className={`type-section-header text-navy ${styles.title}`}>
            {title}
          </h2>
        </div>
        {action}
      </header>
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

import alertIcon from '../../../../assets/admin/dashboard/alert.svg';

const SIZE = {
  /** Inside the admin dashboard's Stock Distribution panel. */
  dashboard: {
    box: 'h-15.75 gap-3.5 border-black/10 px-2.75 shadow-chip-sm',
    icon: 'size-11.75',
    glyph: 'h-6.5 w-1.25',
    title: 'text-card-title',
    detail: 'text-body',
  },
  /** Full-width banner on the Inventory overview. */
  inventory: {
    box: 'h-17.75 gap-3.5 border-black/22 pl-6 shadow-control',
    icon: 'size-13',
    glyph: 'h-7.25 w-1.5',
    title: 'text-card-title',
    detail: 'text-subtitle',
  },
  /** Full-width banner on the Inventory Logs tab (Kedebideri type). */
  log: {
    box: 'h-20.75 gap-3.75 border-black/22 pl-5 font-tab shadow-control',
    icon: 'size-13.25',
    glyph: 'h-9 w-1.75',
    title: 'text-card-title',
    detail: 'text-body',
  },
} as const;

interface LowStockAlertProps {
  title: string;
  detail: string;
  size?: keyof typeof SIZE;
}

/** Amber "items are running low" banner. */
export function LowStockAlert({ title, detail, size = 'dashboard' }: LowStockAlertProps) {
  const look = SIZE[size];
  return (
    <div className={`flex items-center rounded-card border-[0.5px] bg-alert-bg ${look.box}`}>
      <span className={`flex shrink-0 items-center justify-center rounded-control bg-alert-icon-bg ${look.icon}`}>
        <img src={alertIcon} alt="" className={look.glyph} />
      </span>
      <div className="flex min-w-0 flex-col">
        <p className={`${look.title} leading-tight font-semibold text-alert-title`}>{title}</p>
        <p className={`${look.detail} leading-tight font-semibold text-alert-body`}>{detail}</p>
      </div>
    </div>
  );
}

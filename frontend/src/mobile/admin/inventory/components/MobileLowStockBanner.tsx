import alertIcon from '../../../../assets/admin/dashboard/alert.svg';

interface MobileLowStockBannerProps {
  title: string;
  detail: string;
}

/** Amber "items are running low" banner (Figma Low-stock alert, Mobile · Dashboard / Logs). */
export function MobileLowStockBanner({ title, detail }: MobileLowStockBannerProps) {
  return (
    <div className="flex gap-2.5 rounded-xl bg-inv-low p-3 text-inv-low-ink">
      <span className="flex size-6.75 shrink-0 items-center justify-center rounded-[7px] bg-inv-low-tile">
        <img src={alertIcon} alt="" className="h-3.5 w-0.75" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.75">
        <p className="text-inv-base font-bold">{title}</p>
        <p className="text-inv-xs">{detail}</p>
      </div>
    </div>
  );
}

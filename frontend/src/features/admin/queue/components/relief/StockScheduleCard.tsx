import arrowIcon from "../../../../../assets/admin/queue/relief/arrow-up-right.svg";
import calendarIcon from "../../../../../assets/admin/queue/relief/calendar.svg";
import locationIcon from "../../../../../assets/admin/queue/relief/location.svg";
import boxIcon from "../../../../../assets/admin/queue/relief/shipping-box.svg";
import {
  NOT_SET,
  shortDate,
  timeLabel,
  type DistributionDto,
} from "../../../../../services/adminQueue";

interface StockScheduleCardProps {
  distribution: DistributionDto | null;
  /** Packs no longer available: claimed (admin) or already reserved by registered households (public). */
  used: number;
  /** Admin only: Edit Details opens Edit Stock & Schedule. Left out on the public Queue. */
  onEdit?: () => void;
}

/**
 * STOCK & SCHEDULE (Figma 2221:17189): available relief packs, distribution date and time, and location,
 * with Edit Details (2252:17508) opening Edit Stock & Schedule. On the admin page it also shows the Inventory
 * bundle this batch gives out and how many are ready (each claim takes one).
 */
export function StockScheduleCard({
  distribution,
  used,
  onEdit,
}: StockScheduleCardProps) {
  const remaining =
    distribution?.capacity != null
      ? Math.max(0, distribution.capacity - used)
      : null;
  const packs =
    distribution?.capacity != null
      ? `${remaining}/${distribution.capacity} Packs`
      : "Not set";
  const date = shortDate(distribution?.date).replace(".", "");
  const time =
    distribution?.date && distribution.time
      ? timeLabel(distribution.time)
      : null;

  const tile =
    "flex gap-1.5 rounded-[13px] border border-rq-tile-border bg-rq-tile";
  return (
    <section
      aria-labelledby="rq-stock"
      className="flex w-133.5 shrink-0 flex-col rounded-panel border border-rq-card-border bg-white px-8 pt-6.5 pb-7"
    >
      <div className="flex items-center justify-between">
        <h2 id="rq-stock" className="type-section-header text-rq-label">
          Stock &amp; Schedule
        </h2>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            disabled={!distribution}
            className="flex cursor-pointer items-center gap-1 font-body text-button font-medium text-black hover:underline disabled:cursor-wait disabled:opacity-60"
          >
            Edit Details
            <img src={arrowIcon} alt="" width={15} height={15} />
          </button>
        )}
      </div>

      <div className={`mt-5 h-22 items-center px-7.5 ${tile}`}>
        <span className="flex h-11.25 w-12.5 shrink-0 items-center justify-center rounded-xl border border-rq-icon-border bg-white">
          <img src={boxIcon} alt="" width={20} height={21.42} />
        </span>
        <div className="ml-2.5">
          <p className="font-body text-label font-semibold text-rq-meta uppercase">
            Available Relief Packs
          </p>
          <p className="font-body text-page-title font-semibold text-black tabular-nums">
            {packs}
          </p>
          {onEdit && distribution && (
            <p
              className={`font-body text-label font-semibold ${
                !distribution.bundleName || (distribution.bundleReady ?? 0) === 0 ? "text-aq-high-title" : "text-rq-meta"
              }`}
            >
              {distribution.bundleName
                ? `${distribution.bundleName} · ${(distribution.bundleReady ?? 0).toLocaleString("en-US")} ready in Inventory`
                : "No relief bundle chosen. Click Edit Details."}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3.25">
        <div className={`h-18.5 items-start px-3.5 pt-4 ${tile}`}>
          <img
            src={calendarIcon}
            alt=""
            width={17.25}
            height={18.72}
            className="mt-0.5 shrink-0"
          />
          <div className="ml-1 min-w-0">
            <p className="font-body text-label font-semibold text-rq-meta uppercase">
              Date &amp; Time
            </p>
            <p className="truncate font-body text-button font-semibold text-black">
              {date}
              {time && (
                <>
                  <span aria-hidden className="mx-1.5 text-rq-meta">
                    •
                  </span>
                  {time}
                </>
              )}
            </p>
          </div>
        </div>
        <div className={`h-18.5 items-start px-4 pt-4 ${tile}`}>
          <img
            src={locationIcon}
            alt=""
            width={20}
            height={20}
            className="shrink-0"
          />
          <div className="ml-1 min-w-0">
            <p className="font-body text-label font-semibold text-rq-meta uppercase">
              Location
            </p>
            <p className="truncate font-body text-button font-semibold text-black">
              {distribution?.location || NOT_SET}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import circleCheckIcon from "../../../../../assets/admin/queue/relief/circle-check.svg";
import type { QueuePriority } from "../../../../../data/admin/queue";
import { PriorityBadge } from "./ReliefBadges";

/** One household in the Now Serving card. */
export interface ServingSlot {
  /** Request id, used by Mark as Claimed. null when only the overview knows this household. */
  id: number | null;
  /** Reference number on the admin page, household name on the public Queue. */
  referenceNo: string;
  queueNo: string;
  priority: QueuePriority;
}

interface NowServingCardProps {
  serving: ServingSlot | null;
  next: ServingSlot | null;
  loading: boolean;
  busy?: boolean;
  /** Admin only. Without these the card is read-only (public Queue). */
  onClaimAndNext?: () => void;
  onSkip?: () => void;
}

/**
 * NOW SERVING (Figma 2221:17088): the household at the counter with its queue chip and priority,
 * Mark as Claimed & Call Next (2284:11337) and Skip (2284:11342), then UP NEXT under a rule.
 */
export function NowServingCard({
  serving,
  next,
  loading,
  busy = false,
  onClaimAndNext,
  onSkip,
}: NowServingCardProps) {
  const canAct = serving?.id != null && !busy;
  return (
    <section
      aria-labelledby="rq-now-serving"
      className="flex min-w-0 grow basis-0 flex-col rounded-panel border border-rq-card-border bg-white px-9.5 pt-7.5 pb-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            id="rq-now-serving"
            className="flex items-center gap-2 type-section-header text-rq-label"
          >
            <span
              aria-hidden
              className="size-2.25 rounded-full bg-rq-banner-on"
            />
            Now Serving
          </h2>
          <p className="mt-1 truncate font-body text-rq-serving font-bold text-black tabular-nums">
            {serving
              ? serving.referenceNo
              : loading
                ? "Loading…"
                : "No one waiting"}
          </p>
        </div>
        {serving && (
          <span className="shrink-0 rounded-xl bg-navy px-3.25 py-2 font-heading text-button font-semibold text-white">
            {serving.queueNo}
          </span>
        )}
      </div>

      <div className="mt-6 flex items-center gap-3.25">
        {serving ? (
          <PriorityBadge priority={serving.priority} />
        ) : (
          <span className="h-9" />
        )}
        {onClaimAndNext && (
          <button
            type="button"
            onClick={onClaimAndNext}
            disabled={!canAct}
            className="ml-auto flex h-control-compact cursor-pointer items-center gap-2.5 rounded-xl bg-navy px-3.25 font-heading text-button font-semibold text-white transition-colors hover:bg-rq-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <img src={circleCheckIcon} alt="" width={14.33} height={14.33} />
            {busy ? "Saving…" : "Mark as Claimed & Call Next"}
          </button>
        )}
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            disabled={!serving || !next || busy}
            title="Move this household behind the next one"
            className="h-control-compact cursor-pointer rounded-xl bg-rq-skip px-4 font-heading text-button font-semibold text-rq-skip-ink transition-colors hover:bg-rq-skip-hover hover:text-rq-skip-ink-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            Skip
          </button>
        )}
      </div>

      <hr className="mt-6.5 border-t border-rq-tile-border" />

      <div className="mt-5 flex items-center justify-between gap-4 pl-2">
        <div className="min-w-0">
          <p className="type-section-header text-rq-label">Up Next</p>
          <p className="truncate font-body text-card-title font-normal text-rq-up-next tabular-nums">
            {next ? next.referenceNo : "—"}
          </p>
        </div>
        {next && <PriorityBadge priority={next.priority} />}
      </div>
    </section>
  );
}

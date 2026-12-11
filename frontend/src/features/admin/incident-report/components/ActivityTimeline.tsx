import timelineCore from '../../../../assets/admin/incident-report/timeline-core.svg';
import timelineFirst from '../../../../assets/admin/incident-report/timeline-first.svg';
import timelineRing from '../../../../assets/admin/incident-report/timeline-ring.svg';
import type { ReportActivity } from '../../../../data/admin/incidentReports';

/** Dispatch & review history: a blue ring icon, the time, then the entry (Figma 2263:14422, section 7). */
export function ActivityTimeline({ items }: { items: readonly ReportActivity[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {items.map((item, index) => (
        <li key={item.time + item.text} className="flex gap-2">
          {index === 0 ? (
            <img src={timelineFirst} alt="" className="mt-0.5 size-5.75 shrink-0" />
          ) : (
            <span className="relative mt-0.5 flex size-5.75 shrink-0 items-center justify-center">
              <img src={timelineRing} alt="" className="absolute size-5.25" />
              <img src={timelineCore} alt="" className="absolute size-3.5" />
            </span>
          )}
          <div className="flex flex-col">
            <span className="text-caption font-bold text-review-heading tabular-nums">{item.time}</span>
            <span className="text-label font-semibold text-black">{item.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

import { useState } from 'react';
import scheduleIcon from '../../../../assets/queue/schedule.svg';
import siteIcon from '../../../../assets/queue/site.svg';
import type { QueueEntry } from '../../../../data/queue';
import { priorityPillClass } from '../../../../features/queue/priorityStyle';

interface MobileQueueRowProps {
  entry: QueueEntry;
  /** Every other row is light blue. */
  tinted: boolean;
  claimed: boolean;
}

/** One household's name (or a sample reference number) and its prioritization. Tapping expands the schedule (Figma 1114:10693). Same icons as desktop. */
export function MobileQueueRow({ entry, tinted, claimed }: MobileQueueRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <li className={`shrink-0 rounded-2xl shadow-mobile-row ${tinted ? 'bg-donated-panel' : 'bg-white'} ${open ? 'pb-6.75' : ''}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-mobile-queue-row w-full cursor-pointer items-center justify-between pr-5.5 pl-4.5 font-display"
      >
        <span className="min-w-0 truncate pr-3 text-left text-mobile-reference text-black" title={entry.name ?? entry.reference}>
          {entry.name ?? entry.reference}
        </span>
        <span
          className={`flex h-7.75 w-22.75 shrink-0 items-center justify-center rounded-[15px] text-xl ${priorityPillClass(entry.prioritization)}`}
        >
          {entry.prioritization}
        </span>
      </button>
      {open && (
        <div
          className={`mt-1.5 mr-6.75 ml-7.5 rounded-xl pt-6 pb-5 pl-2.75 font-display text-black ${tinted ? 'bg-white' : 'bg-donated-panel'}`}
        >
          <dl className="grid grid-cols-[1.75rem_auto_auto_1fr] items-start gap-y-3 text-mobile-body leading-[1.25]">
            <img src={scheduleIcon} alt="" className="mt-0.5 h-3.5 w-4.5" />
            <dt className="font-bold">Schedule</dt>
            <span aria-hidden className="ml-1">
              :
            </span>
            <dd className="ml-1">
              {entry.scheduleDate}
              {entry.scheduleTime && (
                <>
                  <br />
                  {entry.scheduleTime}
                </>
              )}
            </dd>
            <img src={siteIcon} alt="" className="size-4.5" />
            <dt className="font-bold">Site</dt>
            <span aria-hidden className="ml-1">
              :
            </span>
            <dd className="ml-1">{entry.site}</dd>
          </dl>
          <p className="mt-7.5 ml-15 text-xs leading-[normal] font-bold">Queue No.</p>
          <div className="mt-2.5 flex gap-3.5 pl-4.25">
            <span className="flex h-8.75 w-35.75 items-center justify-center rounded-xl border border-black bg-white text-mobile-body">
              {entry.queueNumber}
            </span>
            <span
              className={`flex h-8.75 w-24.25 items-center justify-center rounded-card border border-black text-mobile-body ${
                claimed ? 'bg-success text-white' : 'bg-mobile-unclaimed text-white/85'
              }`}
            >
              {claimed ? 'claimed' : 'waiting'}
            </span>
          </div>
        </div>
      )}
    </li>
  );
}

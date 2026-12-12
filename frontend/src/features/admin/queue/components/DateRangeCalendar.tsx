import { useState } from 'react';
import arrowDownIcon from '../../../../assets/admin/queue/arrow-down.svg';
import arrowUpIcon from '../../../../assets/admin/queue/arrow-up.svg';
import caretIcon from '../../../../assets/admin/queue/month-caret.svg';

export interface DateRange {
  /** yyyy-mm-dd */
  start: string | null;
  end: string | null;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The 42 days (6 weeks) shown for a month, starting on the Sunday on or before the 1st. */
function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

interface DateRangeCalendarProps {
  range: DateRange;
  onChange: (range: DateRange) => void;
  /** Month shown first, yyyy-mm-dd. */
  initialMonth: string;
}

/**
 * Date range calendar (Figma 1805:16601). First click picks the start, second the end.
 * Up/down arrows change the month. Clear empties the range; Today picks today only.
 */
export function DateRangeCalendar({ range, onChange, initialMonth }: DateRangeCalendarProps) {
  const [view, setView] = useState(() => {
    const [y, m] = initialMonth.split('-').map(Number);
    return { year: y, month: m - 1 };
  });

  const shift = (by: number) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + by, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const pick = (key: string) => {
    if (!range.start || range.end || key < range.start) onChange({ start: key, end: null });
    else onChange({ start: range.start, end: key });
  };

  const pickToday = () => {
    const today = new Date();
    setView({ year: today.getFullYear(), month: today.getMonth() });
    onChange({ start: toKey(today), end: toKey(today) });
  };

  const end = range.end ?? range.start;

  return (
    <div
      role="dialog"
      aria-label="Select date range"
      className="relative h-95 w-80.75 border border-black bg-white shadow-raised"
    >
      <p className="absolute top-4.75 left-5.25 flex items-center gap-0.75 text-body font-bold text-black" aria-live="polite">
        {MONTHS[view.month]} {view.year}
        <img src={caretIcon} alt="" className="size-4.5" />
      </p>
      <button
        type="button"
        onClick={() => shift(-1)}
        aria-label="Previous month"
        className="absolute top-5 left-57 flex size-7 cursor-pointer items-center justify-center rounded-tile hover:bg-surface"
      >
        <img src={arrowUpIcon} alt="" className="size-6" />
      </button>
      <button
        type="button"
        onClick={() => shift(1)}
        aria-label="Next month"
        className="absolute top-5 left-65 flex size-7 cursor-pointer items-center justify-center rounded-tile hover:bg-surface"
      >
        <img src={arrowDownIcon} alt="" className="size-6" />
      </button>

      <div className="absolute top-18.5 left-3.5 grid grid-cols-[repeat(7,41.5px)]">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-center text-body text-black">
            {day}
          </span>
        ))}
      </div>

      <div className="absolute top-24.75 left-3.5 grid grid-cols-[repeat(7,41.5px)] grid-rows-[repeat(6,37.2px)]">
        {monthGrid(view.year, view.month).map((date) => {
          const key = toKey(date);
          const inMonth = date.getMonth() === view.month;
          const isEdge = key === range.start || key === end;
          const inRange = range.start !== null && end !== null && key > range.start && key < end;
          return (
            <button
              key={key}
              type="button"
              onClick={() => pick(key)}
              aria-pressed={isEdge || inRange}
              aria-label={date.toDateString()}
              className={`flex cursor-pointer items-center justify-center text-body ${inRange ? 'bg-aq-calendar-link/15' : ''}`}
            >
              <span
                className={`flex size-8 items-center justify-center rounded-full ${
                  isEdge
                    ? 'bg-aq-calendar-link text-white'
                    : `${inMonth ? 'text-black' : 'text-aq-calendar-muted'} hover:bg-surface`
                }`}
              >
                {date.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onChange({ start: null, end: null })}
        className="absolute top-84.5 left-10 cursor-pointer text-body text-aq-calendar-link hover:underline"
      >
        Clear
      </button>
      <button
        type="button"
        onClick={pickToday}
        className="absolute top-84.5 left-58.5 cursor-pointer text-body text-aq-calendar-link hover:underline"
      >
        Today
      </button>
    </div>
  );
}

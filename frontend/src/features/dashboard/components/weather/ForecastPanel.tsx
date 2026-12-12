import { useId, useState } from 'react';
import reloadIcon from '../../../../assets/weather/reload.svg';
import { UnderlineTab } from '../../../../components/UnderlineTab';
import { FORECAST_TABS, forecastSections, type ForecastTab } from '../../../../data/forecast';
import { refreshWeather, useWeather } from '../../weatherStore';
import { DayForecastCard } from './DayForecastCard';
import { Eyebrow } from './Eyebrow';
import { ForecastRow } from './ForecastRow';

/** Right column of the weather details panel (Figma 413:979). */
export function ForecastPanel() {
  const headingId = useId();
  const { days, nextDays, nextDaysCaption, refreshError } = useWeather();

  const [tab, setTab] = useState<ForecastTab>('Today');
  const show = forecastSections(tab);
  const handleReload = () => void refreshWeather();

  return (
    <section aria-labelledby={headingId} className="flex flex-1 flex-col px-12 pt-7 pb-6 text-forecast-ink">
      <div className="flex items-end justify-between">
        <div role="tablist" aria-label="Forecast range" className="flex items-end gap-8">
          {FORECAST_TABS.map((item) => (
            <UnderlineTab key={item} label={item} active={item === tab} tone="dark" onClick={() => setTab(item)} />
          ))}
        </div>
        <button
          type="button"
          onClick={handleReload}
          aria-label="Refresh forecast"
          className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-forecast-ink/25 hover:bg-white"
        >
          <img src={reloadIcon} alt="" className="size-4.5" />
        </button>
      </div>

      <header className="mt-4.5">
        <Eyebrow tone="dark">Weather forecast</Eyebrow>
        <h3 id={headingId} className="mt-2 font-heading text-card-title">
          Watch today’s weather
        </h3>
        <p className="mt-2.5 text-caption leading-5.5 text-slate/87">
          Real-time conditions and short-term forecasts to help you plan the day and stay prepared.
        </p>
        {refreshError && (
          <p role="status" className="mt-1 text-caption text-danger">
            {refreshError}
          </p>
        )}
      </header>

      {show.nextDays && (
        <div className="mt-4 border-t border-forecast-ink/14 pt-3">
          <h4 className="font-heading text-card-title">The next 3 days</h4>
          <p className="mt-1 text-caption text-slate/84">{nextDaysCaption} · local time</p>
          <div className="mt-3 flex">
            {nextDays.map((day, index) => (
              <DayForecastCard key={day.id} day={day} first={index === 0} />
            ))}
          </div>
        </div>
      )}

      {show.allDays && (
        <div className="mt-4 border-t border-forecast-ink/14 pt-3">
          <div className="flex items-end justify-between">
            <h4 className="font-heading text-card-title">5-Day Forecast</h4>
            <Eyebrow tone="dark">High / Low</Eyebrow>
          </div>
          <ul className="mt-1.5">
            {days.map((day, index) => (
              <ForecastRow key={day.id} day={day} isToday={index === 0} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

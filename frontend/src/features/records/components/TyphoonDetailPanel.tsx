import calendarIcon from '../../../assets/records/calendar.svg';
import locationIcon from '../../../assets/records/location.svg';
import hazardIcon from '../../../assets/records/hazard.svg';
import locationWhiteIcon from '../../../assets/records/location-white.svg';
import { DISASTER_TYPE_LABELS } from '../../../data/records';
import type { TyphoonRecord } from '../../../types/dashboard';
import { ImpactBadge } from './ImpactBadge';
import { RecordMeta } from './RecordMeta';

interface TyphoonDetailPanelProps {
  record: TyphoonRecord;
}

/** Right-hand summary of the selected typhoon. */
export function TyphoonDetailPanel({ record }: TyphoonDetailPanelProps) {
  const handleViewAreas = () => {
    const query = encodeURIComponent(record.affectedAreas);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      aria-labelledby="typhoon-detail-title"
      className="flex h-records-h shrink-0 grow-470 basis-records-detail flex-col items-center rounded-sheet bg-white pt-11.25 pb-13.75 shadow-raised"
    >
      <h2 id="typhoon-detail-title" className="px-5 text-center text-navy font-heading text-display">
        {record.name}
      </h2>
      <p className="mt-1 text-caption font-semibold text-primary">{DISASTER_TYPE_LABELS[record.disasterType]}</p>
      {record.impact && (
        <div className="mt-3">
          <ImpactBadge impact={record.impact} size="lg" />
        </div>
      )}
      <div className="mt-4.75 flex w-full justify-center gap-4.5 px-5">
        <RecordMeta icon={calendarIcon} iconClass="size-icon-lg">
          {record.date}
        </RecordMeta>
        <RecordMeta icon={locationIcon} iconClass="size-icon-lg">
          {record.affectedAreas}
        </RecordMeta>
        {record.hazards && (
          <RecordMeta icon={hazardIcon} iconClass="size-icon-lg">
            {record.hazards}
          </RecordMeta>
        )}
      </div>
      <hr className="mt-2.75 w-full border-divider" />
      <img
        src={record.image}
        alt={`${record.disasterType === 'earthquake' ? 'Shaking intensity map' : 'Satellite image'} of ${record.name}`}
        className="mt-7.25 h-81.25 w-records-photo rounded-feature object-cover"
      />
      {record.description && (
        <p className="mt-6.5 w-full max-w-140 px-10 text-center text-body leading-7 text-navy">{record.description}</p>
      )}
      <a href={record.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 text-caption font-semibold text-primary underline">
        {record.sourceLabel}
      </a>
      <button
        type="button"
        onClick={handleViewAreas}
        className="mt-auto flex h-10.75 w-62.75 cursor-pointer items-center justify-center gap-1 rounded-tab bg-primary text-body font-bold text-white shadow-raised hover:brightness-110"
      >
        <img src={locationWhiteIcon} alt="" className="size-icon-xl object-contain" />
        View affected areas
      </button>
    </section>
  );
}

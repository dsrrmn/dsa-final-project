import awarenessMap from '../../../assets/info-center/awareness-map.jpg';
import ideaIcon from '../../../assets/info-center/idea.svg';
import { AWARENESS_TITLE } from '../../../data/informationCenter';

/** First awareness slide: hazard map with the section title and a light-bulb icon. */
export function AwarenessTitleSlide() {
  return (
    <>
      <img src={awarenessMap} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-awareness-from from-23% to-awareness-to opacity-75" />
      <div className="relative flex h-full items-center pl-26">
        <h2 className="max-w-90 font-display text-slide-title font-bold text-slide-ink">{AWARENESS_TITLE}</h2>
        <img src={ideaIcon} alt="" className="ml-4 size-24.75" />
      </div>
    </>
  );
}

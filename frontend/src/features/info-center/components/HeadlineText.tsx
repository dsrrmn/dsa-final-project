import type { WeatherUpdateSlide } from '../../../types/infoCenter';

/** A weather update headline: a link to its PAGASA / PHIVOLCS page when it was scraped, else plain text. */
export function HeadlineText({ slide }: { slide: WeatherUpdateSlide }) {
  if (!slide.url) return <>{slide.headline}</>;
  return (
    <a href={slide.url} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
      {slide.headline}
    </a>
  );
}

import { HeadlineText } from '../../../../features/info-center/components/HeadlineText';
import { useWeatherUpdates } from '../../../../features/info-center/useWeatherUpdates';
import { MobileSwipeCarousel } from './MobileSwipeCarousel';

/** Weather update carousel (Figma news/mobile 1661:14415): the same scraped updates and photos as desktop. */
export function MobileNewsCarousel() {
  const slides = useWeatherUpdates().map((slide) => ({
    key: slide.id,
    content: (
      <>
        <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-mobile-news-from from-12% to-mobile-news-to opacity-60" />
        <div className="relative flex flex-col pt-10.5 pr-14 pl-13.5">
          <p className="text-mobile-news-label font-light text-white">{slide.label}</p>
          <p className="mt-2.75 pl-1 font-display text-sm leading-6 font-bold text-slide-ink underline">
            <HeadlineText slide={slide} />
          </p>
        </div>
      </>
    ),
  }));

  return <MobileSwipeCarousel label="Weather updates" className="h-mobile-news" slides={slides} />;
}

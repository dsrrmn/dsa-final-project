import { useRef, useState } from 'react';
import weatherPhoto from '../../../../assets/dashboard/weather-photo.jpg';
import { useDashboardNews } from '../../../../features/dashboard/useDashboardNews';
import { useWeather } from '../../../../features/dashboard/weatherStore';
import { CarouselDots } from './CarouselDots';
import { MobileNewsSlide } from './MobileNewsSlide';
import { MobileWeatherSlide } from './MobileWeatherSlide';

interface MobileWeatherCarouselProps {
  /** Where the weather slide leads. */
  weatherTo: string;
}

/**
 * Weather and news card (Figma Card 1710:15254). Swipe sideways or tap a dot to change slide.
 * Slides are the same as the desktop carousel: today's weather, then the scraped news slides.
 */
export function MobileWeatherCarousel({ weatherTo }: MobileWeatherCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { reading } = useWeather();
  const newsSlides = useDashboardNews();
  const slideCount = newsSlides.length + 1;

  const onScroll = () => {
    const track = trackRef.current;
    if (track) setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  const goTo = (index: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Weather and news"
      className="relative h-mobile-banner overflow-hidden rounded-card shadow-card"
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {[undefined, ...newsSlides].map((news, index) => (
          <div key={news?.id ?? 'weather'} aria-hidden={index !== active} className="relative size-full shrink-0 snap-start">
            <img src={news ? news.image : weatherPhoto} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-b from-navy/44 via-navy/40 via-45% to-navy/72" />
            <div className="relative size-full">
              {news ? <MobileNewsSlide slide={news} /> : <MobileWeatherSlide weather={reading} to={weatherTo} />}
            </div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2">
        <CarouselDots count={slideCount} active={active} onSelect={goTo} label="Choose slide" />
      </div>
    </section>
  );
}

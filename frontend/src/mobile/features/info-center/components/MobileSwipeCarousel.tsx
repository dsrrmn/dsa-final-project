import { useRef, useState, type ReactNode } from 'react';
import { CarouselDots } from '../../dashboard/components/CarouselDots';

interface MobileSwipeCarouselProps {
  label: string;
  /** Height and radius of the card, e.g. h-mobile-news. */
  className: string;
  slides: readonly { key: string; content: ReactNode }[];
}

/** Rounded card that swipes sideways between slides, with dots near the bottom. */
export function MobileSwipeCarousel({ label, className, slides }: MobileSwipeCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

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
      aria-label={label}
      className={`relative shrink-0 overflow-hidden rounded-info shadow-raised ${className}`}
    >
      <div ref={trackRef} onScroll={onScroll} className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        {slides.map((slide, index) => (
          <div key={slide.key} aria-hidden={index !== active} className="relative size-full shrink-0 snap-start">
            {slide.content}
          </div>
        ))}
      </div>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
        <CarouselDots count={slides.length} active={active} onSelect={goTo} label={`Choose ${label.toLowerCase()} slide`} size="sm" />
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';
import { CarouselArrow } from '../../../components/CarouselArrow';

interface SlideFrameProps {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  className?: string;
  children: ReactNode;
}

/** 233px carousel card with the blue arrows centered on each side. */
export function SlideFrame({ label, onPrevious, onNext, className = '', children }: SlideFrameProps) {
  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`relative h-info-slide overflow-hidden shadow-raised ${className}`}
    >
      {children}
      <CarouselArrow direction="previous" onClick={onPrevious} className="absolute top-1/2 left-4 -translate-y-1/2" />
      <CarouselArrow direction="next" onClick={onNext} className="absolute top-1/2 right-4 -translate-y-1/2" />
    </section>
  );
}

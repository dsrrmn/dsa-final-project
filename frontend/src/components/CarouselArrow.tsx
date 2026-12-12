import arrowLeft from '../assets/dashboard/arrow-left.svg';
import arrowRight from '../assets/dashboard/arrow-right.svg';

interface CarouselArrowProps {
  direction: 'previous' | 'next';
  onClick: () => void;
  className?: string;
}

export function CarouselArrow({ direction, onClick, className = '' }: CarouselArrowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'next' ? 'Next slide' : 'Previous slide'}
      className={`z-10 cursor-pointer rounded-full transition-transform hover:scale-105 ${className}`}
    >
      <img src={direction === 'next' ? arrowRight : arrowLeft} alt="" className="h-10.25 w-10" />
    </button>
  );
}

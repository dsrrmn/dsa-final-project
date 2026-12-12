interface CarouselDotsProps {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  label: string;
  /** md: weather card dots. sm: Information Center carousels (10px dots, closer together). */
  size?: 'md' | 'sm';
}

const SIZE = {
  md: { group: 'gap-6.25', dot: 'size-3.25' },
  sm: { group: 'gap-2', dot: 'size-2.5' },
} as const;

/** Slide dots under the weather card (Figma Ellipse 1 / 2): blue for the current slide, white for the rest. */
export function CarouselDots({ count, active, onSelect, label, size = 'md' }: CarouselDotsProps) {
  return (
    <div role="group" aria-label={label} className={`flex ${SIZE[size].group}`}>
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Slide ${index + 1}`}
          aria-current={index === active ? 'true' : undefined}
          className={`${SIZE[size].dot} cursor-pointer rounded-full ${index === active ? 'bg-primary' : 'bg-white'}`}
        />
      ))}
    </div>
  );
}

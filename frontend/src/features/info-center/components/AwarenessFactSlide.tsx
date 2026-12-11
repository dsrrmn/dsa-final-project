import { useClickWithoutDrag } from '../../../lib/useClickWithoutDrag';
import type { AwarenessFact } from '../../../types/infoCenter';

interface AwarenessFactSlideProps {
  fact: AwarenessFact;
  /** Opens the fact's Educational Facts panel. */
  onOpen: () => void;
}

const TINT_FROM: Record<AwarenessFact['tint'], string> = {
  navy: 'from-hazard-navy',
  blue: 'from-hazard-blue',
};

/** Hazard title card: full-bleed photo, dark navy overlay and the centered title. The whole card opens its panel. */
export function AwarenessFactSlide({ fact, onOpen }: AwarenessFactSlideProps) {
  const clickHandlers = useClickWithoutDrag(onOpen);

  return (
    <button
      type="button"
      {...clickHandlers}
      aria-haspopup="dialog"
      aria-label={`${fact.title}. Open facts`}
      className="group relative flex size-full cursor-pointer items-center justify-center px-20"
    >
      <img src={fact.image} alt="" className="absolute inset-0 size-full object-cover" />
      <span
        className={`absolute inset-0 bg-linear-to-r from-23% to-hazard-to opacity-75 ${TINT_FROM[fact.tint]}`}
      />
      <h3 className="relative text-card-title font-bold text-white uppercase">{fact.title}</h3>
      {/* Dark blue hover / focus overlay showing the card opens a panel. */}
      <span className="pointer-events-none absolute inset-0 bg-navy/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
    </button>
  );
}

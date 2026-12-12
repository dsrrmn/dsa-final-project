import ringInner from '../../../assets/info-center/go-bag-ring-inner.svg';
import ringOuter from '../../../assets/info-center/go-bag-ring.svg';

interface ReadinessRingProps {
  value: string;
  /** Completion percentage (0 to 100) shown as the blue progress arc. */
  progress: number;
}

const RING_CENTER = 60;
const RING_RADIUS = 50.5;
const RING_STROKE = 19;

/** Grey ring with blue progress fill and the Go-Bag readiness in the middle (Figma 2338:5677-5680). */
export function ReadinessRing({ value, progress }: ReadinessRingProps) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div
      className="relative h-28.75 w-30 shrink-0"
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Emergency Go-Bag readiness"
    >
      <img src={ringOuter} alt="" width={120} height={115} className="absolute top-0 left-0" />
      <svg
        viewBox="0 0 120 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={RING_STROKE}
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - clamped}
          className="transition-[stroke-dashoffset,opacity] duration-300 ease-out"
          style={{ opacity: clamped > 0 ? 1 : 0 }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 rounded-full shadow-field" aria-hidden="true" />
      <img src={ringInner} alt="" width={82} height={80} className="absolute top-4.5 left-4.75" />
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1.5 font-display text-black">
        <span className="font-heading text-page-title leading-4.5 tabular-nums">{value}</span>
        <span className="text-caption leading-4.5 font-medium">Ready</span>
      </div>
    </div>
  );
}

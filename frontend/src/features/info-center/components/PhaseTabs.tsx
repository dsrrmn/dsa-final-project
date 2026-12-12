import type { GuidePhase } from '../../../types/infoCenter';

interface PhaseTabsProps {
  active: GuidePhase;
  onChange: (phase: GuidePhase) => void;
}

const PHASES: readonly { key: GuidePhase; label: string }[] = [
  { key: 'before', label: 'BEFORE' },
  { key: 'during', label: 'DURING' },
  { key: 'after', label: 'AFTER' },
];

/** BEFORE / DURING / AFTER switch (Figma: Component 22). Local state only; the route does not change. */
export function PhaseTabs({ active, onChange }: PhaseTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Guide phase"
      className="grid h-12.5 grid-cols-3 items-center gap-7 rounded-full bg-surface px-5.5 shadow-raised"
    >
      {PHASES.map((phase) => {
        const isActive = phase.key === active;
        return (
          <button
            key={phase.key}
            type="button"
            role="tab"
            id={`guide-tab-${phase.key}`}
            aria-selected={isActive}
            aria-controls="guide-panel"
            onClick={() => onChange(phase.key)}
            className={`h-8.25 cursor-pointer rounded-full font-bold transition-colors ${
              isActive ? 'bg-primary text-white shadow-raised' : 'text-ink hover:bg-white/60'
            }`}
          >
            {phase.label}
          </button>
        );
      })}
    </div>
  );
}

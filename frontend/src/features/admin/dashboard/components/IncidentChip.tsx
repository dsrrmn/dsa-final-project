import { INCIDENT_TYPE } from './incidentColors';

interface IncidentChipProps {
  type: string;
}

/** Colored incident-type pill on an admin incident card. */
export function IncidentChip({ type }: IncidentChipProps) {
  const chip = INCIDENT_TYPE[type.toLowerCase()] ?? INCIDENT_TYPE.other;
  return (
    <span
      className={`flex h-6.75 min-w-20.75 items-center justify-center rounded-pill px-3 text-body leading-4.5 font-semibold text-white shadow-chip ${chip.bg}`}
    >
      {chip.label}
    </span>
  );
}

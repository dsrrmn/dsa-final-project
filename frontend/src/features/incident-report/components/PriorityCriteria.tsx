import { PRIORITY_CRITERIA } from '../../../data/incidentTriage';

/** "RULE-BASED PRIORITY CRITERIA (BASIS FOR AUTOMATIC TRIAGE)" panel on step 02. */
export function PriorityCriteria() {
  return (
    <section
      aria-labelledby="priority-criteria-title"
      className="flex flex-col gap-3 rounded-search border border-field-border bg-white p-card"
    >
      <h3 id="priority-criteria-title" className="type-section-header text-navy">
        RULE-BASED PRIORITY CRITERIA (BASIS FOR AUTOMATIC TRIAGE)
      </h3>
      <ul className="grid grid-cols-2 gap-row-gap">
        {PRIORITY_CRITERIA.map((rule) => (
          <li key={rule.title} className="flex flex-col gap-1 rounded-card border border-criteria bg-surface px-row-x py-row-y">
            <p className="type-row-title font-bold text-navy">{rule.title}</p>
            <p className="type-caption text-subtitle-ink">{rule.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

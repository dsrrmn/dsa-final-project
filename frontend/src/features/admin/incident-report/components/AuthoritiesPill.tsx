/** Green outlined "YES — CDRRMO" pill (Figma 2263:14422); grey when authorities were not notified. */
export function AuthoritiesPill({ label }: { label: string | null }) {
  const notified = label !== null;
  return (
    <span
      className={`flex h-9.25 w-fit items-center rounded-pill border px-6 text-subtitle font-bold ${
        notified ? 'border-notified-line bg-notified text-ticket-authorities' : 'border-review-box-border bg-review-meta text-review-pill-ink'
      }`}
    >
      {label ?? 'NOT NOTIFIED'}
    </span>
  );
}

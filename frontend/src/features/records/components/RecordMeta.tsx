interface RecordMetaProps {
  icon: string;
  iconClass: string;
  children: string;
}

/** Icon + caption in the detail panel's date / area / hazard row. */
export function RecordMeta({ icon, iconClass, children }: RecordMetaProps) {
  return (
    <span className="flex items-center gap-1">
      <img src={icon} alt="" className={`shrink-0 object-contain ${iconClass}`} />
      <span className="font-display text-caption leading-6 font-medium text-ink">{children}</span>
    </span>
  );
}

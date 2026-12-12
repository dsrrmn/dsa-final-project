interface StatTileProps {
  title: string;
  value: string;
  caption: string;
  /** Background color class of the selected group. */
  bg: string;
  /** large = the second, taller tile with the bigger number. */
  large?: boolean;
}

/** Colored number tile on the right of the Demographics panel. */
export function StatTile({ title, value, caption, bg, large = false }: StatTileProps) {
  return (
    <div className={`flex w-demo-tile flex-col pt-4 pl-7.75 font-bold text-white ${large ? 'h-32.25' : 'h-25.75'} ${bg}`}>
      <span className="text-subtitle uppercase">{title}</span>
      <span className={large ? 'mt-1.5 text-5xl leading-14' : 'text-display leading-12'}>{value}</span>
      <span className="text-caption">{caption}</span>
    </div>
  );
}

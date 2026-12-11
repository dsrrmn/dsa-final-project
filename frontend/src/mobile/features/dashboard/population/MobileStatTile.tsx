interface MobileStatTileProps {
  title: string;
  value: string;
  caption?: string;
  /** Background color class of the selected group. */
  bg: string;
  /** large = the wider tile with the bigger number. */
  large?: boolean;
}

/** Colored number tile under the donut (Figma Rectangle 147 / 148). */
export function MobileStatTile({ title, value, caption, bg, large = false }: MobileStatTileProps) {
  return (
    <div className={`flex h-26.25 flex-col items-center justify-center font-bold text-white ${large ? 'flex-[195]' : 'flex-[166]'} ${bg}`}>
      <span className="text-sm uppercase">{title}</span>
      <span className={large ? 'text-mobile-tile-large' : 'text-mobile-tile'}>{value}</span>
      {caption && <span className="text-layer">{caption}</span>}
    </div>
  );
}

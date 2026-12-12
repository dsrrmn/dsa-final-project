import { CopyButton } from '../../../components/CopyButton';
import { Tile } from '../../../components/Tile';

interface HotlineNumberPillProps {
  number: string;
  /** Agency name, shown above the number and read out with the copy button. */
  name: string;
}

/** Navy hotline tile (Rectangle 245): agency name over its number, with a copy icon. */
export function HotlineNumberPill({ number, name }: HotlineNumberPillProps) {
  return (
    <Tile tone="navy" className="h-hotline-pill justify-between gap-2 pr-3.5 pl-3">
      <span className="min-w-0 font-heading">
        <span className="block truncate text-label leading-4 font-bold">{name}</span>
        <span className="block text-caption leading-4">{number}</span>
      </span>
      <CopyButton label={`${name} ${number}`} text={number} tone="dark" />
    </Tile>
  );
}

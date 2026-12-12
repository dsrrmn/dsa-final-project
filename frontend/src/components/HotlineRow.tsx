import type { Hotline } from '../types/dashboard';
import { CopyButton } from './CopyButton';
import { Tile } from './Tile';

interface HotlineRowProps {
  hotline: Hotline;
  tone: 'navy' | 'inset';
}

/** Hotline row with name, number and a copy button. */
export function HotlineRow({ hotline, tone }: HotlineRowProps) {
  const isNavy = tone === 'navy';
  return (
    <Tile tone={tone} className="h-hotline justify-between px-row-x">
      <div className="flex flex-col gap-0.5">
        <span className={`type-row-title font-bold ${isNavy ? 'text-white' : 'text-ink'}`}>{hotline.name}</span>
        <span className={`type-caption tabular-nums ${isNavy ? 'text-surface' : 'text-muted'}`}>{hotline.phone}</span>
      </div>
      <CopyButton label={hotline.name} text={hotline.phone} tone={isNavy ? 'dark' : 'light'} />
    </Tile>
  );
}

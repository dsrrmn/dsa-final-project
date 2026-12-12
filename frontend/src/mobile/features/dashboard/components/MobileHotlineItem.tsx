import type { Hotline } from '../../../../types/dashboard';
import { MobileCopyButton } from './MobileCopyButton';

interface MobileHotlineItemProps {
  hotline: Hotline;
  /** Dark = barangay hotlines, Light = disaster hotline result (Figma Mobile / Hotline item). */
  tone: 'dark' | 'light';
  /** 14px text (Information Center hotlines card) instead of 16px. */
  compact?: boolean;
}

export function MobileHotlineItem({ hotline, tone, compact = false }: MobileHotlineItemProps) {
  const dark = tone === 'dark';
  return (
    <div
      className={`flex min-h-16 items-center gap-2 rounded-card border border-black/4 py-1 pr-1 pl-4 shadow-inset ${
        dark ? 'bg-navy' : 'bg-surface'
      }`}
    >
      <div className={`flex min-w-0 flex-1 flex-col ${compact ? 'text-sm leading-6' : 'text-base'}`}>
        <span className={`font-bold ${dark ? 'text-white' : 'text-ink'}`}>{hotline.name}</span>
        <span className={dark ? 'text-surface' : 'text-muted'}>{hotline.phone}</span>
      </div>
      <MobileCopyButton label={hotline.name} text={hotline.phone} tone={tone} />
    </div>
  );
}

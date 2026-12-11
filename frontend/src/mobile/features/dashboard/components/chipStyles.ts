const BASE =
  'flex h-8 shrink-0 cursor-pointer items-center rounded-nav border border-black/4 px-4 text-sm font-semibold shadow-inset';

/** Filter chip classes (Figma Mobile / Filter chip 1710:14694), for chip buttons and the More link. */
export const chipClass = (selected: boolean) => `${BASE} ${selected ? 'bg-primary text-white' : 'bg-surface text-ink'}`;

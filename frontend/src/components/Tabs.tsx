import type { ReactNode } from 'react';

interface TabItem<K extends string> {
  key: K;
  label: string;
}

interface TabsProps<K extends string> {
  items: readonly TabItem<K>[];
  active: K;
  onChange: (key: K) => void;
  /** Extra element at the end of the row, such as a "More" link. */
  trailing?: ReactNode;
  label: string;
}

const TAB_BASE =
  'flex h-8.75 flex-1 cursor-pointer items-center justify-center rounded-card border border-black/4 type-button shadow-inset';

/** Segmented pill tabs (Figma: Component 6 inside the hotline panel). */
export function Tabs<K extends string>({ items, active, onChange, trailing, label }: TabsProps<K>) {
  return (
    <div role="tablist" aria-label={label} className="flex h-11 items-center gap-0.75 rounded-card border border-black/4 bg-surface px-1 shadow-inset">
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.key)}
            className={`${TAB_BASE} ${isActive ? 'bg-primary text-white' : 'bg-card text-ink hover:bg-white'}`}
          >
            {item.label}
          </button>
        );
      })}
      {trailing}
    </div>
  );
}

/** Class list for a link styled like an inactive tab. */
export const TAB_LINK_CLASS = `${TAB_BASE} bg-card text-ink hover:bg-white`;

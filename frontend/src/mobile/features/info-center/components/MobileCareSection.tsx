import type { ReactNode } from 'react';
import type { CareItem } from '../../../../types/infoCenter';

interface MobileCareSectionProps {
  title: string;
  /** DO's / DON'Ts icon from desktop; those sections use the larger extra-bold heading. */
  icon?: string;
  items: readonly CareItem[];
  /** Bold the lead phrase of each bullet (Figma bolds Step-by-Step Care and DO's, not DON'Ts). */
  boldLabels?: boolean;
  /** Bullet text size: step (14px) or advice (15px), both on 35px lines. */
  text: 'step' | 'advice';
  /** Number the items (Step-by-Step Care) instead of using bullets. */
  ordered?: boolean;
}

/** Grey inset box in the first-aid popup (Figma stepbystep / do's / dont). */
export function MobileCareSection({ title, icon, items, boldLabels = true, text, ordered = false }: MobileCareSectionProps) {
  let heading: ReactNode = <h3 className="text-xl leading-8.75 font-bold">{title}</h3>;
  if (icon) {
    heading = (
      <h3 className="flex items-center gap-2.5 text-xl leading-8.75 font-extrabold">
        <img src={icon} alt="" className="size-8.25" />
        {title}
      </h3>
    );
  }

  const List = ordered ? 'ol' : 'ul';

  return (
    <section className="rounded-info bg-surface pt-2 pr-4 pb-5 pl-3.5 text-ink shadow-field">
      {heading}
      <List
        className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 font-medium ${text === 'step' ? 'text-mobile-care-step' : 'text-advice'}`}
      >
        {items.map((item) => (
          <li key={item.label}>
            {boldLabels ? <strong className="font-bold">{item.label}:</strong> : `${item.label}:`} {item.text}
          </li>
        ))}
      </List>
    </section>
  );
}

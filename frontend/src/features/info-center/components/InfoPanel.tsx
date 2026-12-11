import type { ReactNode } from 'react';
import { CloseButton } from '../../../components/CloseButton';

interface InfoPanelProps {
  /** id for the heading, used by the dialog's aria-labelledby. */
  titleId: string;
  title: string;
  onClose: () => void;
  /** Padding around the body; the first-aid and facts pop-ups inset their boxes differently. */
  bodyClassName?: string;
  children: ReactNode;
}

/** White 1203 × 819 Information Center pop-up with a title bar and close X (first aid, disaster facts). */
export function InfoPanel({ titleId, title, onClose, bodyClassName = 'px-6.75 pt-6 pb-5.5', children }: InfoPanelProps) {
  return (
    <article className="flex h-first-aid-modal-h w-first-aid-modal flex-col rounded-dialog bg-white shadow-dialog">
      <header className="flex h-19 shrink-0 items-center justify-between border-b border-ink pr-6.75 pl-10.25">
        <h2 id={titleId} className="text-ink uppercase font-heading text-display">
          {title}
        </h2>
        <CloseButton label={`Close ${title}`} onClick={onClose} />
      </header>
      <div className={`flex min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </article>
  );
}

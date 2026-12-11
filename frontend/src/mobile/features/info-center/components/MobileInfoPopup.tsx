import type { ReactNode } from 'react';
import { CloseButton } from '../../../../components/CloseButton';
import { Modal } from '../../../../components/Modal';

interface MobileInfoPopupProps {
  title: string;
  onClose: () => void;
  /** Body under the title bar. A function gets a close() that plays the closing animation. */
  children: ReactNode;
}

const TITLE_ID = 'mobile-info-popup-title';

/**
 * White 340 × 730 Information Center popup with a title bar and the desktop close X
 * (Figma firstaid/pop-up 1661:14476 and educFacts/pop-up 1661:14938).
 */
export function MobileInfoPopup({ title, onClose, children }: MobileInfoPopupProps) {
  return (
    <div className="fixed inset-0 z-1000 bg-linear-to-b from-mobile-scrim-from to-mobile-scrim-to">
      <Modal onClose={onClose} labelledBy={TITLE_ID} blurBackdrop={false} contained closeOnBackdrop>
        {(close) => (
          <article className="mt-mobile-aid-popup-top flex h-[min(var(--spacing-mobile-aid-popup-h),calc(100dvh-185px))] w-mobile-aid-popup-w flex-col overflow-hidden rounded-info bg-white shadow-raised">
            <header className="flex h-11.5 shrink-0 items-center justify-between border-b border-ink pr-4.5 pl-5.75">
              <h2 id={TITLE_ID} className="font-display text-base leading-4.25 font-extrabold tracking-heading text-ink uppercase">
                {title}
              </h2>
              <CloseButton label={`Close ${title}`} onClick={close} />
            </header>
            {children}
          </article>
        )}
      </Modal>
    </div>
  );
}

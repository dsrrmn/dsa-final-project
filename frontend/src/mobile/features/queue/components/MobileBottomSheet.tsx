import type { ReactNode } from 'react';
import { Modal } from '../../../../components/Modal';

interface MobileBottomSheetProps {
  labelledBy: string;
  onClose: () => void;
  /** Sheet height and layout, e.g. h-mobile-goods-sheet. */
  className?: string;
  /** Sheet content. Gets a close() that plays the closing animation first. */
  children: (close: () => void) => ReactNode;
}

/** White sheet that rises from the bottom with a grab handle (Figma Request / View All Goods sheets). Tapping above it closes it. */
export function MobileBottomSheet({ labelledBy, onClose, className = '', children }: MobileBottomSheetProps) {
  return (
    <div className="fixed inset-0 z-1000 bg-linear-to-b from-mobile-scrim-from to-mobile-scrim-to">
      <Modal onClose={onClose} labelledBy={labelledBy} blurBackdrop={false} contained>
        {(close) => (
          <div className="flex h-dvh w-screen flex-col justify-end">
            <button type="button" aria-label="Close" tabIndex={-1} onClick={close} className="min-h-6 flex-1 cursor-default" />
            <section
              className={`relative flex max-h-[calc(100dvh-24px)] w-full flex-col rounded-t-mobile-sheet-top bg-white ${className}`}
            >
              <span aria-hidden className="absolute top-3.75 left-1/2 h-1.25 w-11.25 -translate-x-1/2 rounded-full bg-mobile-handle" />
              {children(close)}
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { Modal } from '../../../../components/Modal';
import type { UploadedDocument } from '../../../../data/admin/queue';
import { PopupCloseButton } from './CloseButton';
import { DocumentCard } from './DocumentCard';

const TITLE_ID = 'admin-queue-documents-title';

/** "View All Documents (Full Size)" popup (Figma 1887:11245): every uploaded ID, larger. */
export function DocumentsPopup({ documents, onClose }: { documents: readonly UploadedDocument[]; onClose: () => void }) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} contained closeOnBackdrop tinted>
      {(close) => (
        <section className="flex w-95.5 flex-col items-center rounded-[27px] bg-white pt-10.75 pb-5.5 shadow-raised">
          <h2 id={TITLE_ID} className="sr-only">
            Uploaded documents
          </h2>
          <div className="flex flex-col gap-4.75">
            {documents.map((document) => (
              <DocumentCard key={document.name} document={document} size="large" />
            ))}
          </div>
          <div className="mt-4.75 flex w-full justify-end pr-12.75">
            <PopupCloseButton onClick={close} />
          </div>
        </section>
      )}
    </Modal>
  );
}

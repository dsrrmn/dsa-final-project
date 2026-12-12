import { useEffect, useState } from 'react';
import verifiedIcon from '../../../../assets/admin/queue/verified.svg';
import type { UploadedDocument } from '../../../../data/admin/queue';
import { fetchProtectedAssetBlobUrl } from '../../../../services/api';

function useProtectedSrc(url: string, live?: boolean): string | null {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!live) return;
    const controller = new AbortController();
    let created: string | null = null;
    fetchProtectedAssetBlobUrl(url, controller.signal)
      .then((next) => {
        created = next;
        setBlobUrl(next);
      })
      .catch(() => {
        if (!controller.signal.aborted) setBlobUrl(null);
      });
    return () => {
      controller.abort();
      if (created) URL.revokeObjectURL(created);
    };
  }, [url, live]);
  return live ? blobUrl : url;
}

/** Picture of the ID, or a PDF tile with an Open link. Clicking an image opens it full size in a new tab. */
function Preview({ document, className }: { document: UploadedDocument; className: string }) {
  const src = useProtectedSrc(document.image, document.live);
  if (document.isPdf) {
    return (
      <a
        href={src ?? document.image}
        target="_blank"
        rel="noreferrer"
        className={`flex flex-col items-center justify-center gap-1 bg-dropzone text-primary hover:underline ${className}`}
      >
        <span className="text-page-title font-bold">PDF</span>
        <span className="text-caption">Open file</span>
      </a>
    );
  }
  if (document.live) {
    return (
      <a href={src ?? '#'} target="_blank" rel="noreferrer" className={`block ${className}`} title="Open full size">
        {src && <img src={src} alt={document.name} className="size-full object-cover" />}
      </a>
    );
  }
  return <img src={document.image} alt={document.name} className={`object-cover ${className}`} />;
}

/**
 * Uploaded ID with its name, status and file size.
 * small: the 250px card in Household Details (Figma 1879:9470). large: the 296px card in the documents popup (1887:11248).
 * Live uploads say "Uploaded" (not yet checked by an admin); the sample cards keep "Verified".
 */
export function DocumentCard({ document, size }: { document: UploadedDocument; size: 'small' | 'large' }) {
  const status = document.live ? 'Uploaded' : 'Verified';
  if (size === 'small') {
    return (
      <figure className="relative h-43 w-62.5 shrink-0 overflow-hidden rounded-xl border border-aq-doc-border">
        <Preview document={document} className="absolute inset-0 size-full" />
        <figcaption className="absolute inset-x-0 bottom-0 h-13.5 rounded-b-xl border-t border-aq-caption-border bg-white">
          <span className="absolute top-2.25 left-3.5 text-caption text-black">{document.name}</span>
          <span className="absolute top-6.75 left-4 flex items-center gap-0.75 text-caption leading-none text-aq-verified">
            {!document.live && <img src={verifiedIcon} alt="" className="size-3" />}
            {status}
          </span>
          <span className="absolute top-7.5 right-1.5 text-caption text-aq-file-size">{document.size}</span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className="w-74">
      <Preview document={document} className="block h-53.5 w-74 overflow-hidden rounded-t-xl border border-b-0 border-aq-doc-border" />
      <figcaption className="relative -mt-1 h-13.5 rounded-b-xl border border-aq-caption-border bg-white">
        <span className="absolute top-2 left-4.75 text-caption text-black">{document.name}</span>
        <span className="absolute top-6.5 left-5.5 flex items-center gap-1 text-caption leading-none text-aq-verified">
          {!document.live && <img src={verifiedIcon} alt="" className="h-3.5 w-3.25" />}
          {status}
        </span>
        <span className="absolute top-7.5 right-1.5 text-caption text-aq-file-size">{document.size}</span>
      </figcaption>
    </figure>
  );
}

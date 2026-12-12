import { useState } from 'react';
import inspectIcon from '../../../../assets/admin/incident-report/inspect.svg';
import { Modal } from '../../../../components/Modal';
import type { ReportEvidence } from '../../../../data/admin/incidentReports';

function isVideoEvidence(evidence: ReportEvidence): boolean {
  if (evidence.contentType?.startsWith('video/')) return true;
  return /\.(mp4|mov|webm)$/i.test(evidence.fileName);
}

/** Attached photo/video with an "Inspect Full Size" preview modal over its corner (Figma 2263:14422). */
export function EvidencePhoto({ evidence }: { evidence: ReportEvidence }) {
  const [fullOpen, setFullOpen] = useState(false);
  const isVideo = isVideoEvidence(evidence);

  return (
    <>
      <div className="relative h-95.25 w-full overflow-hidden rounded-sheet bg-black/5">
        {isVideo ? (
          <video src={evidence.image} controls className="size-full object-contain bg-black" />
        ) : (
          <img src={evidence.image} alt={evidence.fileName} className="size-full object-cover object-center" />
        )}
        <button
          type="button"
          onClick={() => setFullOpen(true)}
          className="absolute right-3.75 bottom-3 flex h-13 w-70.25 cursor-pointer items-center gap-2.75 rounded-search border border-inspect-border bg-card/20 pl-9.25 text-card-title font-bold text-white shadow-raised backdrop-blur-sm hover:bg-card/30"
        >
          <img src={inspectIcon} alt="" className="size-5.75" />
          Inspect Full Size
        </button>
      </div>
      {fullOpen && (
        <Modal onClose={() => setFullOpen(false)} labelledBy="evidence-full-title" tinted>
          <div className="relative flex max-h-[90vh] max-w-[90vw] flex-col gap-3 rounded-sheet bg-white p-6 shadow-modal">
            <div className="flex items-center justify-between gap-6">
              <h3 id="evidence-full-title" className="text-card-title font-bold text-navy">
                {evidence.fileName}
              </h3>
              <button
                type="button"
                onClick={() => setFullOpen(false)}
                className="cursor-pointer rounded-pill border border-outline px-4 py-1 text-subtitle font-bold text-navy hover:bg-surface"
              >
                Close
              </button>
            </div>
            {isVideo ? (
              <video src={evidence.image} controls className="max-h-[75vh] max-w-[82vw] rounded-card bg-black" />
            ) : (
              <img src={evidence.image} alt={evidence.fileName} className="max-h-[75vh] max-w-[82vw] rounded-card object-contain" />
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

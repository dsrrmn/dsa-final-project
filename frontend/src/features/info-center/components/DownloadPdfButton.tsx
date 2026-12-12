import { useState } from 'react';
import downloadIcon from '../../../assets/info-center/download.svg';
import { Button } from '../../../components/Button';
import type { DisasterGuide } from '../../../types/infoCenter';
import { downloadGuidePdf } from '../guidePdf';

interface DownloadPdfButtonProps {
  guide: DisasterGuide;
}

/** Saves the whole guide (before, during and after) as a PDF. */
export function DownloadPdfButton({ guide }: DownloadPdfButtonProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadGuidePdf(guide);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button
      size="bare"
      disabled={downloading}
      onClick={() => void handleDownload()}
      aria-label={`Download ${guide.title} as PDF`}
      className="btn w-full shrink-0 shadow-raised"
    >
      <img src={downloadIcon} alt="" className="size-5" />
      {downloading ? 'Preparing PDF...' : 'Download PDF'}
    </Button>
  );
}

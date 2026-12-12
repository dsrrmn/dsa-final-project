import { buildTextPdf, downloadBlob, loadPdfImage, type PdfBlock, type PdfImage } from '../../lib/textPdf';
import type { DisasterGuide, GuidePhase } from '../../types/infoCenter';

const PHASE_TITLES: Record<GuidePhase, string> = { before: 'Before', during: 'During', after: 'After' };
const PHASES: readonly GuidePhase[] = ['before', 'during', 'after'];

/** Loads every unique phase image once so shared URLs are encoded only once. */
async function loadPhaseImages(guide: DisasterGuide): Promise<Record<GuidePhase, PdfImage[]>> {
  const cache = new Map<string, Promise<PdfImage | null>>();
  const get = (url: string) => {
    let pending = cache.get(url);
    if (!pending) {
      pending = loadPdfImage(url);
      cache.set(url, pending);
    }
    return pending;
  };

  const entries = await Promise.all(
    PHASES.map(async (phase) => {
      const loaded = await Promise.all(guide.images[phase].map(get));
      const images = loaded.filter((img): img is PdfImage => img !== null);
      return [phase, images] as const;
    }),
  );

  return Object.fromEntries(entries) as Record<GuidePhase, PdfImage[]>;
}

/** The whole guide (all three phases with their images/infographics) as PDF blocks. */
function guideBlocks(guide: DisasterGuide, phaseImages: Record<GuidePhase, PdfImage[]>): PdfBlock[] {
  const blocks: PdfBlock[] = [
    { text: guide.title, size: 20, bold: true },
    { text: 'Barangay DRRM Information Center', size: 10, spaceBefore: 2 },
  ];
  for (const phase of PHASES) {
    const content = guide.phases[phase];
    const images = phaseImages[phase];
    blocks.push({
      text: `${PHASE_TITLES[phase]} the disaster`,
      size: 15,
      bold: true,
      spaceBefore: 16,
      keepWithNext: true,
    });
    if (images.length > 0) {
      blocks.push({ kind: 'image-row', images, spaceBefore: 8, maxHeight: 165 });
    }
    if (content.intro) blocks.push({ text: content.intro, bold: true, spaceBefore: 8 });
    for (const section of content.sections) {
      blocks.push({ text: section.title, size: 11.5, bold: true, spaceBefore: 8 });
      for (const item of section.items) blocks.push({ text: item, bullet: true, spaceBefore: 2 });
    }
  }
  return blocks;
}

/** Downloads e.g. "typhoon-guide.pdf" with every phase and its images/infographics. */
export async function downloadGuidePdf(guide: DisasterGuide): Promise<void> {
  const phaseImages = await loadPhaseImages(guide);
  downloadBlob(buildTextPdf(guideBlocks(guide, phaseImages)), `${guide.topic}-guide.pdf`);
}

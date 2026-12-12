/**
 * Builds an A4 PDF (Helvetica + embedded JPEG images) in the browser, with word wrap and page breaks.
 * No library: the standard Helvetica fonts are built into every PDF reader, and images are embedded
 * as JPEG XObjects (/DCTDecode) rasterized via an offscreen canvas.
 */

export interface PdfImage {
  /** Raw baseline RGB JPEG bytes. */
  jpeg: Uint8Array<ArrayBuffer>;
  /** Intrinsic pixel width of the JPEG. */
  width: number;
  /** Intrinsic pixel height of the JPEG. */
  height: number;
}

export interface PdfTextBlock {
  kind?: 'text';
  text: string;
  size?: number;
  bold?: boolean;
  /** Extra left indent in points. */
  indent?: number;
  /** Draws a bullet before the first line, hanging the wrapped lines under the text. */
  bullet?: boolean;
  /** Space above the block in points. */
  spaceBefore?: number;
  /** Keep this block on the same page as the immediately following block. */
  keepWithNext?: boolean;
}

export interface PdfImageRowBlock {
  kind: 'image-row';
  images: readonly PdfImage[];
  /** Space above the row in points. */
  spaceBefore?: number;
  /** Horizontal gap between images in points. */
  gap?: number;
  /** Maximum height of each image in points. */
  maxHeight?: number;
}

export type PdfBlock = PdfTextBlock | PdfImageRowBlock;

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;
const BULLET_INDENT = 14;
const MAX_IMAGE_PX = 1200;

/** Approximate Helvetica advance widths (in ems), close enough for wrapping. */
function charWidth(ch: string, bold: boolean): number {
  let w: number;
  if (ch === ' ') w = 0.278;
  else if ("il.,'|!:;`".includes(ch)) w = 0.24;
  else if ('fjtrI()[]-'.includes(ch)) w = 0.34;
  else if ('mwMW'.includes(ch)) w = 0.85;
  else if (/[A-Z]/.test(ch)) w = 0.68;
  else if (/[0-9]/.test(ch)) w = 0.556;
  else w = 0.53;
  return bold ? w * 1.06 : w;
}

function textWidth(text: string, size: number, bold: boolean): number {
  let ems = 0;
  for (let i = 0; i < text.length; i += 1) ems += charWidth(text.charAt(i), bold);
  return ems * size;
}

/** PDF standard fonts use a Latin-1-like encoding: swap typographic characters for plain ones. */
function toLatin1(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
    .replace(/[^\x20-\xff]/g, '');
}

const escape = (text: string) => text.replace(/[\\()]/g, (ch) => `\\${ch}`);

function wrap(text: string, size: number, bold: boolean, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && textWidth(candidate, size, bold) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface SizedImage {
  image: PdfImage;
  drawW: number;
  drawH: number;
  slotW: number;
}

function sizeImageRow(block: PdfImageRowBlock): { sized: SizedImage[]; rowH: number; gap: number } {
  const gap = block.gap ?? 12;
  const maxH = block.maxHeight ?? 165;
  const availW = PAGE_W - MARGIN * 2;
  const cols = Math.max(1, block.images.length);
  const slotW = (availW - gap * (cols - 1)) / cols;
  const sized = block.images.map((image) => {
    const scale = Math.min(slotW / image.width, maxH / image.height);
    return { image, drawW: image.width * scale, drawH: image.height * scale, slotW };
  });
  const rowH = sized.reduce((max, item) => Math.max(max, item.drawH), 0);
  return { sized, rowH, gap };
}

/** Estimates the height a block needs before breaking a page for `keepWithNext`. */
function blockHeight(block: PdfBlock): number {
  if (block.kind === 'image-row') {
    return (block.spaceBefore ?? 0) + sizeImageRow(block).rowH;
  }
  const size = block.size ?? 10.5;
  const leading = size * 1.35;
  const left = MARGIN + (block.indent ?? 0) + (block.bullet ? BULLET_INDENT : 0);
  const lines = wrap(toLatin1(block.text), size, block.bold ?? false, PAGE_W - MARGIN - left);
  return (block.spaceBefore ?? 0) + lines.length * leading;
}

/**
 * Loads a browser-accessible image URL (e.g. WebP, PNG, JPG) and encodes it as
 * a baseline JPEG with a white background for transparent corners.
 */
export async function loadPdfImage(src: string): Promise<PdfImage | null> {
  try {
    const img = new Image();
    if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
    if (typeof img.decode === 'function') {
      await img.decode().catch(() => undefined);
    }
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    if (naturalW <= 0 || naturalH <= 0) return null;

    const scale = Math.min(1, MAX_IMAGE_PX / Math.max(naturalW, naturalH));
    const width = Math.max(1, Math.round(naturalW * scale));
    const height = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (!blob) return null;
    const jpeg = new Uint8Array(await blob.arrayBuffer());
    return { jpeg, width, height };
  } catch {
    return null;
  }
}

/** Lays the blocks out on as many pages as needed and returns the PDF file. */
export function buildTextPdf(blocks: readonly PdfBlock[]): Blob {
  const imageRegistry = new Map<PdfImage, { name: string; image: PdfImage }>();
  const registerImage = (image: PdfImage): string => {
    const existing = imageRegistry.get(image);
    if (existing) return existing.name;
    const name = `Im${imageRegistry.size + 1}`;
    imageRegistry.set(image, { name, image });
    return name;
  };

  interface PageStream {
    ops: string[];
    imageNames: Set<string>;
  }

  const pages: PageStream[] = [];
  let current: PageStream = { ops: [], imageNames: new Set() };
  let y = PAGE_H - MARGIN;

  const newPage = () => {
    pages.push(current);
    current = { ops: [], imageNames: new Set() };
    y = PAGE_H - MARGIN;
  };

  for (let idx = 0; idx < blocks.length; idx += 1) {
    const block = blocks[idx];
    if (block.kind === 'image-row') {
      if (block.images.length === 0) continue;
      const { sized, rowH, gap } = sizeImageRow(block);
      const spaceBefore = y < PAGE_H - MARGIN ? (block.spaceBefore ?? 0) : 0;
      if (y - spaceBefore - rowH < MARGIN && y < PAGE_H - MARGIN) {
        newPage();
      } else {
        y -= spaceBefore;
      }
      let slotX = MARGIN;
      for (const item of sized) {
        const name = registerImage(item.image);
        current.imageNames.add(name);
        const drawX = slotX + (item.slotW - item.drawW) / 2;
        const drawY = y - item.drawH;
        current.ops.push(
          `q ${item.drawW.toFixed(2)} 0 0 ${item.drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm /${name} Do Q`,
        );
        slotX += item.slotW + gap;
      }
      y -= rowH;
      continue;
    }

    const size = block.size ?? 10.5;
    const bold = block.bold ?? false;
    const leading = size * 1.35;
    const left = MARGIN + (block.indent ?? 0);
    const textLeft = left + (block.bullet ? BULLET_INDENT : 0);
    const lines = wrap(toLatin1(block.text), size, bold, PAGE_W - MARGIN - textLeft);

    const spaceBefore = y < PAGE_H - MARGIN ? (block.spaceBefore ?? 0) : 0;
    const nextBlock = block.keepWithNext ? blocks[idx + 1] : undefined;
    const neededWithNext = spaceBefore + lines.length * leading + (nextBlock ? blockHeight(nextBlock) : 0);
    if (nextBlock && y - neededWithNext < MARGIN && y < PAGE_H - MARGIN) {
      newPage();
    } else {
      y -= spaceBefore;
    }

    lines.forEach((line, index) => {
      if (y - leading < MARGIN) newPage();
      y -= leading;
      const font = bold ? 'F2' : 'F1';
      if (block.bullet && index === 0) current.ops.push(`BT /F1 ${size} Tf ${left} ${y.toFixed(2)} Td (-) Tj ET`);
      current.ops.push(`BT /${font} ${size} Tf ${textLeft} ${y.toFixed(2)} Td (${escape(line)}) Tj ET`);
    });
  }
  pages.push(current);

  // Objects: 1 catalog, 2 page tree, 3 Helvetica, 4 Helvetica-Bold, image XObjects, then page + content pairs.
  const imageEntries = Array.from(imageRegistry.values());
  const firstImageId = 5;
  const imageIdByName = new Map<string, number>();
  imageEntries.forEach((entry, i) => imageIdByName.set(entry.name, firstImageId + i));

  const firstPageId = firstImageId + imageEntries.length;
  const pageIds = pages.map((_, i) => firstPageId + i * 2);
  const totalObjects = firstPageId + pages.length * 2 - 1;

  const objects: Uint8Array<ArrayBuffer>[][] = [];
  objects[1] = [latin1Bytes('<< /Type /Catalog /Pages 2 0 R >>')];
  objects[2] = [
    latin1Bytes(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`),
  ];
  objects[3] = [latin1Bytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')];
  objects[4] = [latin1Bytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')];

  imageEntries.forEach((entry, i) => {
    const id = firstImageId + i;
    const { image } = entry;
    objects[id] = [
      latin1Bytes(
        `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.jpeg.length} >>\nstream\n`,
      ),
      image.jpeg,
      latin1Bytes('\nendstream'),
    ];
  });

  pages.forEach((page, i) => {
    const pageId = pageIds[i];
    const content = page.ops.join('\n');
    const contentBytes = latin1Bytes(content);
    const xObjectEntries = Array.from(page.imageNames)
      .map((name) => `/${name} ${imageIdByName.get(name)} 0 R`)
      .join(' ');
    const xObjectDict = xObjectEntries ? ` /XObject << ${xObjectEntries} >>` : '';
    objects[pageId] = [
      latin1Bytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
          `/Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjectDict} >> /Contents ${pageId + 1} 0 R >>`,
      ),
    ];
    objects[pageId + 1] = [
      latin1Bytes(`<< /Length ${contentBytes.length} >>\nstream\n`),
      contentBytes,
      latin1Bytes('\nendstream'),
    ];
  });

  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let totalBytes = 0;
  const push = (chunk: Uint8Array<ArrayBuffer>) => {
    chunks.push(chunk);
    totalBytes += chunk.length;
  };

  push(latin1Bytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
  const offsets: number[] = [];
  for (let id = 1; id <= totalObjects; id += 1) {
    offsets[id] = totalBytes;
    push(latin1Bytes(`${id} 0 obj\n`));
    for (const part of objects[id]) push(part);
    push(latin1Bytes('\nendobj\n'));
  }

  const xrefAt = totalBytes;
  let trailer = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= totalObjects; id += 1) {
    trailer += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  trailer += `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  push(latin1Bytes(trailer));

  return new Blob(chunks, { type: 'application/pdf' });
}

/** One byte per character (the text was already reduced to Latin-1). */
function latin1Bytes(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(text.length));
  for (let i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i) & 0xff;
  return bytes;
}

/** Saves a Blob as a file through a temporary link. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

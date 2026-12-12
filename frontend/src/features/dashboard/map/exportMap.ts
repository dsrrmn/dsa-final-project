/**
 * Saves what a Leaflet map currently shows (tiles, hazard zones and markers) as a PNG or a one-page PDF.
 * Shared by the desktop and mobile Download Map buttons.
 */

export type MapFormat = 'png' | 'pdf';

function waitForImage(image: HTMLImageElement): Promise<void> {
  if (image.complete && image.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('Map image did not finish loading')), 8000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error('Map image could not be loaded'));
    };
  });
}

/**
 * Draws the hazard zones. Positions come from the overlay <svg>'s box and viewBox rather than getScreenCTM(),
 * which WebKit (iPad Safari) computes without the page's CSS zoom, putting the zones off the image.
 */
function drawVisibleZones(context: CanvasRenderingContext2D, mapElement: HTMLElement, mapRect: DOMRect) {
  for (const svg of mapElement.querySelectorAll<SVGSVGElement>('.leaflet-overlay-pane svg')) {
    const box = svg.viewBox.baseVal;
    if (!box || box.width === 0 || box.height === 0) continue;
    const rect = svg.getBoundingClientRect();
    const scaleX = rect.width / box.width;
    const scaleY = rect.height / box.height;

    for (const path of svg.querySelectorAll<SVGPathElement>('path.map-zone')) {
      const pathData = path.getAttribute('d');
      if (!pathData) continue;
      const styles = getComputedStyle(path);
      const opacity = Number.parseFloat(styles.opacity) || 1;
      const shape = new Path2D(pathData);
      context.save();
      context.translate(rect.left - mapRect.left, rect.top - mapRect.top);
      context.scale(scaleX, scaleY);
      context.translate(-box.x, -box.y);
      context.fillStyle = styles.fill;
      context.strokeStyle = styles.stroke;
      context.lineWidth = Number.parseFloat(styles.strokeWidth) || 1;
      context.lineJoin = 'round';
      context.globalAlpha = opacity * (Number.parseFloat(styles.fillOpacity) || 1);
      context.fill(shape);
      context.globalAlpha = opacity * (Number.parseFloat(styles.strokeOpacity) || 1);
      context.stroke(shape);
      context.restore();
    }
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Map image could not be created')), type, 0.92);
  });
}

async function createPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const image = await canvasToBlob(canvas, 'image/jpeg');
  const imageBytes = new Uint8Array(await image.arrayBuffer());
  const pageWidth = 595.28;
  const pageHeight = pageWidth * (canvas.height / canvas.width);
  const content = new TextEncoder().encode(`q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`);
  const objects: Uint8Array[] = [
    new TextEncoder().encode('<< /Type /Catalog /Pages 2 0 R >>'),
    new TextEncoder().encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    new TextEncoder().encode(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    ),
    new Uint8Array(),
    new TextEncoder().encode(`<< /Length ${content.length} >>\nstream\n${new TextDecoder().decode(content)}\nendstream`),
  ];

  const chunks: Uint8Array[] = [new TextEncoder().encode('%PDF-1.4\n')];
  const offsets = [0];
  let byteLength = chunks[0].length;

  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(byteLength);
    const header = new TextEncoder().encode(`${index + 1} 0 obj\n`);
    const footer = new TextEncoder().encode('\nendobj\n');
    let body: Uint8Array;
    if (index === 3) {
      body = new TextEncoder().encode(
        `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`,
      );
      const endStream = new TextEncoder().encode('\nendstream');
      const objectBytes = [header, body, imageBytes, endStream, footer];
      chunks.push(...objectBytes);
      byteLength += objectBytes.reduce((length, part) => length + part.length, 0);
      continue;
    }
    body = objects[index];
    const objectBytes = [header, body, footer];
    chunks.push(...objectBytes);
    byteLength += objectBytes.reduce((length, part) => length + part.length, 0);
  }

  const xrefOffset = byteLength;
  const xref = [
    `xref\n0 ${offsets.length}\n`,
    '0000000000 65535 f \n',
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
  ].join('');
  const xrefBytes = new TextEncoder().encode(xref);
  const pdfBuffer = new ArrayBuffer(byteLength + xrefBytes.length);
  const pdfBytes = new Uint8Array(pdfBuffer);
  let writeOffset = 0;
  for (const chunk of chunks) {
    pdfBytes.set(chunk, writeOffset);
    writeOffset += chunk.length;
  }
  pdfBytes.set(xrefBytes, writeOffset);
  return new Blob([pdfBuffer], { type: 'application/pdf' });
}

/** Draws the map element onto a canvas and downloads it, e.g. barangay-map-2026-12-09.png. */
export async function exportMap(mapElement: HTMLElement, format: MapFormat): Promise<void> {
  const mapRect = mapElement.getBoundingClientRect();
  const scale = Math.max(1, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(mapRect.width * scale);
  canvas.height = Math.round(mapRect.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas export is unavailable');
  context.scale(scale, scale);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, mapRect.width, mapRect.height);

  const tiles = Array.from(mapElement.querySelectorAll<HTMLImageElement>('.leaflet-tile-container img.leaflet-tile'));
  await Promise.all(tiles.map(waitForImage));
  for (const tile of tiles) {
    const rect = tile.getBoundingClientRect();
    context.drawImage(
      tile,
      rect.left - mapRect.left,
      rect.top - mapRect.top,
      rect.width,
      rect.height,
    );
  }

  drawVisibleZones(context, mapElement, mapRect);

  const markers = Array.from(mapElement.querySelectorAll<HTMLImageElement>('.leaflet-marker-pane img.leaflet-marker-icon'));
  await Promise.all(markers.map(waitForImage));
  for (const marker of markers) {
    const rect = marker.getBoundingClientRect();
    context.drawImage(
      marker,
      rect.left - mapRect.left,
      rect.top - mapRect.top,
      rect.width,
      rect.height,
    );
  }

  const blob = format === 'png'
    ? await canvasToBlob(canvas, 'image/png')
    : await createPdf(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `barangay-map-${new Date().toISOString().slice(0, 10)}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import { useRef, useState, type DragEvent } from 'react';
import uploadIcon from '../../../assets/incident-report/upload.png';

const MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.mp4', '.mov'];

interface EvidenceDropzoneProps {
  files: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Interactive "Take Photo, Record Video, or Upload" area on step 03.4. */
export function EvidenceDropzone({ files, onAddFiles, onRemoveFile }: EvidenceDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const validateAndAdd = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      const lower = file.name.toLowerCase();
      const hasValidExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
      if (!hasValidExt) {
        setFileError(`Unsupported file "${file.name}". Allowed: JPG, PNG, MP4, MOV.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setFileError(`"${file.name}" exceeds the 50MB limit.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length > 0) {
      setFileError(null);
      onAddFiles(valid);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    validateAndAdd(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex h-64 cursor-pointer flex-col items-center justify-center rounded-slide border-2 border-dashed transition ${dragging ? 'border-primary bg-primary/5' : 'border-[#9aa9bb] bg-white hover:border-primary/70'
          }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.mp4,.mov,image/jpeg,image/png,video/mp4,video/quicktime"
          className="hidden"
          onChange={(event) => {
            validateAndAdd(event.target.files);
            event.target.value = '';
          }}
        />
        <img src={uploadIcon} alt="" className="size-12" />
        <span className="mt-5 font-heading text-card-title text-navy">Take Photo, Record Video, or Upload</span>
        <span className="mt-1 type-caption text-subtitle-ink">
          Supports JPG, PNG, MP4, MOV (Max 50MB) • Helps dispatch verify faster
        </span>
        <span className="mt-3.5 flex h-control-compact items-center gap-2 rounded-pill border border-stepper-border bg-surface px-compact-x type-button text-primary">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-primary stroke-2">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.5" />
            <path d="M21 16l-5-5-9 9" strokeLinejoin="round" />
          </svg>
          Choose File or Drag &amp; Drop Here
        </span>
      </div>

      {fileError && (
        <p role="alert" className="type-row-title text-exit">
          {fileError}
        </p>
      )}

      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center gap-2 rounded-pill border border-outline bg-white px-3.5 py-1.5 type-row-title text-navy shadow-chip-sm"
            >
              <span className="max-w-52 truncate">{file.name}</span>
              <span className="type-caption text-placeholder tabular-nums">({formatBytes(file.size)})</span>
              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                className="cursor-pointer font-bold text-exit hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

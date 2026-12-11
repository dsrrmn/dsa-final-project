import { useState, type DragEvent } from 'react';
import uploadIcon from '../../../assets/queue/upload-id.svg';
import { describeFile } from '../requestValidation';
import { FilePicker } from './FilePicker';
import { RequiredMark } from './RequiredMark';

interface ValidIdDropzoneProps {
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string;
}

/** "Upload proof of Valid ID" dashed box in the Request popup (Figma 1562:5041). Click or drop a file. */
export function ValidIdDropzone({ file, onFile, error }: ValidIdDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onFile(dropped);
  };

  const border = error ? 'border-priority-high-border' : dragging ? 'border-primary' : 'border-primary/57';

  return (
    <div className="flex flex-col">
      <span className="ml-0.5 text-body leading-6 text-black">
        Upload proof of Valid ID
        <RequiredMark />
      </span>
      <FilePicker label="Upload proof of Valid ID" onPick={onFile}>
        {(open) => (
          <button
            type="button"
            onClick={open}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            aria-describedby={error ? 'valid-id-error' : undefined}
            className={`mt-2 flex h-40 w-full cursor-pointer flex-col items-center rounded-search border border-dashed bg-dropzone pt-6.5 ${border}`}
          >
            <img src={uploadIcon} alt="" className="size-12.25" />
            {file ? (
              <>
                <span className="mt-2.5 max-w-[90%] truncate text-card-title font-bold tracking-wide text-black">{describeFile(file)}</span>
                <span className="mt-1 text-caption text-request-hint">Click to choose a different file</span>
              </>
            ) : (
              <>
                <span className="mt-2.5 text-card-title font-bold tracking-wide text-black">Click to upload Valid ID</span>
                <span className="mt-1 text-caption text-request-hint">
                  Barangay ID, PhilSys, Voter&apos;s ID, or Driver&apos;s License (JPG, PNG, PDF · max 5 MB)
                </span>
              </>
            )}
          </button>
        )}
      </FilePicker>
      {error && (
        <span id="valid-id-error" role="alert" className="mt-1.5 ml-0.5 text-subtitle text-priority-high-border">
          {error}
        </span>
      )}
    </div>
  );
}

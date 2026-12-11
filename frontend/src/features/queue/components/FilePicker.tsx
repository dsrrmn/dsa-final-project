import { useRef, type ReactNode } from 'react';
import { ACCEPTED_FILE_TYPES } from '../requestValidation';

interface FilePickerProps {
  /** Called with the chosen file, or null when the user cancels the picker. */
  onPick: (file: File | null) => void;
  /** Renders the clickable part; call open() to show the file picker. */
  children: (open: () => void) => ReactNode;
  /** Accessible name for the hidden file input. */
  label: string;
}

/** Hidden JPG / PNG / PDF file input opened by any button the caller renders. */
export function FilePicker({ onPick, children, label }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          if (file) onPick(file);
          // Clear it so picking the same file again still fires onChange.
          event.target.value = '';
        }}
      />
      {children(() => inputRef.current?.click())}
    </>
  );
}

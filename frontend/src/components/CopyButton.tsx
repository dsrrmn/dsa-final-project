import copyOnDark from '../assets/dashboard/copy-light.png';
import copyOnLight from '../assets/dashboard/copy-dark.png';
import { useCopyFeedback } from '../lib/useCopyFeedback';

interface CopyButtonProps {
  label: string;
  /** What gets copied, e.g. the hotline number. */
  text: string;
  /** "dark" for navy backgrounds (white icon), "light" for light backgrounds (navy icon). */
  tone: 'dark' | 'light';
}

/** Copy icon button. While pressed, and for a moment after, a square shows behind the icon. */
export function CopyButton({ label, text, tone }: CopyButtonProps) {
  const { copied, copy } = useCopyFeedback(text);
  const square = tone === 'dark' ? 'bg-white/25' : 'bg-navy/15';

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      aria-live="polite"
      className="group relative flex size-4.75 shrink-0 cursor-pointer items-center justify-center"
    >
      <span
        aria-hidden
        className={`absolute -inset-1.5 rounded-md transition-opacity ${square} ${copied ? 'opacity-100' : 'opacity-0 group-active:opacity-100'}`}
      />
      <img src={tone === 'dark' ? copyOnDark : copyOnLight} alt="" className="relative size-4.75" />
    </button>
  );
}

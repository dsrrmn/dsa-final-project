import copyOnDark from '../../../../assets/dashboard/copy-light.png';
import copyOnLight from '../../../../assets/dashboard/copy-dark.png';
import { useCopyFeedback } from '../../../../lib/useCopyFeedback';

interface MobileCopyButtonProps {
  label: string;
  /** What gets copied, e.g. the hotline number. */
  text: string;
  /** "dark" on navy rows (white icon), "light" on light rows (navy icon). Same icons as desktop. */
  tone: 'dark' | 'light';
}

/** 48px copy button of a hotline row (Figma Icon button / Copy). While pressed, and for a moment after, a square shows behind the icon. */
export function MobileCopyButton({ label, text, tone }: MobileCopyButtonProps) {
  const { copied, copy } = useCopyFeedback(text);
  const square = tone === 'dark' ? 'bg-white/25' : 'bg-navy/15';

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} number copied` : `Copy ${label}`}
      aria-live="polite"
      className="group relative flex size-12 shrink-0 cursor-pointer items-center justify-center"
    >
      <span
        aria-hidden
        className={`absolute inset-2 rounded-lg transition-opacity ${square} ${copied ? 'opacity-100' : 'opacity-0 group-active:opacity-100'}`}
      />
      <img src={tone === 'dark' ? copyOnDark : copyOnLight} alt="" className="relative size-5 object-contain" />
    </button>
  );
}

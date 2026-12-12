import { useCallback, useEffect, useRef, useState } from 'react';

/** How long a Copy button shows its "Copied" look after a press. */
const COPIED_MS = 2000;

/** Older way to copy. Works on plain http (such as a phone on the local network), where navigator.clipboard is blocked. */
function copyWithTextarea(text: string): void {
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.top = '0';
  box.style.left = '0';
  box.style.opacity = '0';
  document.body.appendChild(box);
  box.focus();
  box.select();
  box.setSelectionRange(0, text.length);
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(box);
  }
}

/** Copies with the modern clipboard when the browser allows it, and with the older method otherwise. */
function copyText(text: string): void {
  if (window.isSecureContext && navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => copyWithTextarea(text));
  } else {
    copyWithTextarea(text);
  }
}

/**
 * Copies text and reports `copied` for a short while, so a Copy button can show it was pressed.
 * Every press copies again and restarts the timer.
 */
export function useCopyFeedback(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(() => {
    copyText(text);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }, [text]);

  return { copied, copy };
}
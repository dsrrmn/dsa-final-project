/** Close (X) icon from the Figma Sidebar Navigation header (1710:15337): two crossed bars. */
export function CloseIcon({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  /** light: grey bars on the navy menu. dark: smaller ink bars on a light popup (Figma Icon button / Close menu). */
  const bar =
    tone === 'light' ? 'h-[3.7px] w-[31px] rounded-[5px] bg-panel-grey' : 'h-0.5 w-5 rounded-full bg-ink';
  return (
    <span aria-hidden className="relative block size-6">
      <span className={`absolute top-1/2 left-1/2 -translate-1/2 rotate-45 ${bar}`} />
      <span className={`absolute top-1/2 left-1/2 -translate-1/2 -rotate-45 ${bar}`} />
    </span>
  );
}

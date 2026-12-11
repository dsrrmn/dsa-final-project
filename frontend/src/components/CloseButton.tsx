import closeIcon from '../assets/close.svg';

interface CloseButtonProps {
  label: string;
  onClick: () => void;
}

/** Black X on a small white square (Figma: fa7-solid:remove). */
export function CloseButton({ label, onClick }: CloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-7.75 shrink-0 cursor-pointer items-center justify-center rounded-control bg-white hover:bg-surface"
    >
      <img src={closeIcon} alt="" className="size-6.75" />
    </button>
  );
}

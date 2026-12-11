import closeIcon from '../assets/weather/close.svg';

interface ExitTabProps {
  onExit: () => void;
  className?: string;
}

/** Red "Exit" tab that sticks out of a panel's right edge (Figma: btn/exit-tab). */
export function ExitTab({ onExit, className = '' }: ExitTabProps) {
  return (
    <button
      type="button"
      onClick={onExit}
      className={`flex h-24 w-exit-tab cursor-pointer flex-col items-center justify-center gap-1.5 rounded-r-tab bg-exit px-2 py-3 text-subtitle leading-none font-semibold text-white hover:brightness-110 ${className}`}
    >
      <img src={closeIcon} alt="" className="size-3" />
      <span className="vertical-text">Exit</span>
    </button>
  );
}

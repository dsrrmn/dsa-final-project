import closeIcon from '../../../../../assets/admin/queue/relief/close.svg';

interface ModalHeaderProps {
  id: string;
  title: string;
  subtitle: string;
  onClose: () => void;
}

/** Navy header band of the Relief Distribution popups, with the square x (Figma 2284:10883). */
export function ModalHeader({ id, title, subtitle, onClose }: ModalHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 rounded-t-[21px] bg-navy py-5 pr-10 pl-8">
      <div className="flex flex-col gap-0.5">
        <h2 id={id} className="font-heading text-card-title font-bold text-white">
          {title}
        </h2>
        <p className="font-heading text-subtitle font-light text-white">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-7.25 shrink-0 cursor-pointer items-center justify-center rounded-md bg-navy transition-colors hover:bg-rq-hover"
      >
        <img src={closeIcon} alt="" width={18} height={18} />
      </button>
    </header>
  );
}

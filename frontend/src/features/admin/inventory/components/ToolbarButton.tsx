interface ToolbarButtonProps {
  label: string;
  icon: string;
  iconClass: string;
  onClick: () => void;
  className?: string;
}

/** Navy rounded action button in the Items toolbar (Filter & Sort, Export CSV, Add). */
export function ToolbarButton({ label, icon, iconClass, onClick, className = '' }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-compact cursor-pointer bg-navy px-4 text-white hover:brightness-125 ${className}`}
    >
      <img src={icon} alt="" className={`object-contain ${iconClass}`} />
      {label}
    </button>
  );
}

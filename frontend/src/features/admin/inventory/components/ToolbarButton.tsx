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
      className={`flex h-11.25 cursor-pointer items-center gap-2.5 rounded-full bg-navy pr-4 pl-4 text-body whitespace-nowrap text-white hover:brightness-125 ${className}`}
    >
      <img src={icon} alt="" className={iconClass} />
      {label}
    </button>
  );
}

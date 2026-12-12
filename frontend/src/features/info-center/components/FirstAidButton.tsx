import { Link } from 'react-router';
import playIcon from '../../../assets/info-center/play.svg';
import { firstAidPath } from '../../../routes';
import type { FirstAidProcedure } from '../../../types/infoCenter';
import { useWithBase } from '../../../lib/routeBase';

interface FirstAidButtonProps {
  procedure: FirstAidProcedure;
}

/** Navy row that opens a first-aid procedure. */
export function FirstAidButton({ procedure }: FirstAidButtonProps) {
  const withBase = useWithBase();
  return (
    <Link
      to={withBase(firstAidPath(procedure.id))}
      className="flex h-aid-button items-center rounded-aid bg-navy pr-5.25 pl-6 shadow-raised transition-transform hover:scale-[1.01]"
    >
      <span className="flex w-13 shrink-0">
        <img src={procedure.icon} alt="" className={procedure.iconClass} />
      </span>
      <span className="ml-6 flex-1 font-display text-body leading-none font-bold tracking-heading text-white uppercase">
        {procedure.label}
      </span>
      <img src={playIcon} alt="" className="h-5.75 w-4.25" />
    </Link>
  );
}

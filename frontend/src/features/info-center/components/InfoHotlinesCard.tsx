import { Link } from 'react-router';
import phoneIcon from '../../../assets/info-center/phone-call.svg';
import { Card } from '../../../components/Card';
import { INFO_HOTLINES } from '../../../data/informationCenter';
import { hotlinesPath } from '../../../routes';
import { HotlineNumberPill } from './HotlineNumberPill';
import { useWithBase } from '../../../lib/routeBase';

interface InfoHotlinesCardProps {
  className?: string;
}

/** Emergency Hotlines card. Copy icons are unconnected; See More opens Hotlines - Police. */
export function InfoHotlinesCard({ className = '' }: InfoHotlinesCardProps) {
  const withBase = useWithBase();
  return (
    <Card
      title="Emergency Hotlines"
      variant="info"
      icon={<img src={phoneIcon} alt="" className="size-8.25" />}
      className={className}
      bodyClassName="flex flex-col justify-between gap-3.5 px-3.25 pt-3.25 pb-3.75"
    >
      <ul className="grid flex-1 grid-cols-2 content-center gap-x-4 gap-y-2.25">
        {INFO_HOTLINES.map((hotline) => (
          <li key={hotline.id}>
            <HotlineNumberPill number={hotline.number} name={hotline.name} />
          </li>
        ))}
      </ul>
      <Link
        to={withBase(hotlinesPath('police'))}
        className="flex h-12 shrink-0 items-center justify-center rounded-full bg-ink text-subtitle font-bold text-white shadow-raised hover:bg-navy"
      >
        See More Hotlines →
      </Link>
    </Card>
  );
}

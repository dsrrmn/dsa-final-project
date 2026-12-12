import firstAidIcon from '../../../assets/info-center/first-aid.svg';
import { Card } from '../../../components/Card';
import { FIRST_AID_PROCEDURES } from '../../../data/informationCenter';
import { FirstAidButton } from './FirstAidButton';

/** First Aid Procedures card. Each button opens its procedure page. */
export function FirstAidPanel() {
  return (
    <Card
      title="First Aid Procedures"
      variant="info"
      icon={<img src={firstAidIcon} alt="" className="h-5.5 w-6.25" />}
      className="min-h-first-aid"
      bodyClassName="flex flex-col pt-5 pr-6.75 pb-5 pl-7.75"
    >
      <ul className="flex flex-1 flex-col justify-between gap-5">
        {FIRST_AID_PROCEDURES.map((procedure) => (
          <li key={procedure.id}>
            <FirstAidButton procedure={procedure} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

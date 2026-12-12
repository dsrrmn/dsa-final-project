import { Card } from '../../../components/Card';
import { HotlineRow } from '../../../components/HotlineRow';
import { useHotlineRows } from '../../hotlines/useHotlines';
import { DisasterHotlineTabs } from './DisasterHotlineTabs';

export function HotlinesPanel() {
  const barangayHotlines = useHotlineRows('barangay');
  return (
    <Card title="Emergency Hotlines" className="h-panel" bodyClassName="flex flex-col gap-3 p-card">
      <h3 className="type-row-title font-bold text-ink">Barangay Hotlines</h3>
      <ul className="-mt-1.5 flex flex-col gap-row-gap">
        {barangayHotlines.map((hotline) => (
          <li key={hotline.id}>
            <HotlineRow hotline={hotline} tone="navy" />
          </li>
        ))}
      </ul>
      <h3 className="type-row-title font-bold text-ink">Disaster Hotlines</h3>
      <div className="-mt-1.5">
        <DisasterHotlineTabs />
      </div>
    </Card>
  );
}

import { useLocation } from 'react-router';
import { PageHeader } from '../../../components/PageHeader';

const TOPIC_LABEL: Record<string, string> = {
  typhoon: 'Typhoon',
  volcanic: 'Volcanic eruption',
  landslide: 'Landslide',
  flood: 'Flood',
  earthquake: 'Earthquake',
  fire: 'Fire',
};

/**
 * Information Center page header (Figma header 2251:7144): title and subtitle. Overview and the
 * Disaster Guidelines pages are reached from the "Information Center ⌄" menu in the top nav.
 */
export function InfoCenterHeader() {
  // A disaster guide names its topic; the overview describes the whole center.
  const topic = useLocation().pathname.split('/').pop() ?? '';
  const subtitle = TOPIC_LABEL[topic]
    ? `${TOPIC_LABEL[topic]} preparedness guide for Barangay 1, Bacacay: what to do before, during and after.`
    : 'Disaster guides, first aid and go-bag checklists for Barangay 1, Bacacay.';
  return (
    <div className="sticky top-0 z-20 shadow-header">
      <PageHeader
        title="INFORMATION CENTER"
        subtitle={subtitle}
      />
    </div>
  );
}

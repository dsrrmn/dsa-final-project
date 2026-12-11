import doIcon from '../../../../assets/info-center/care-do.svg';
import dontIcon from '../../../../assets/info-center/care-dont.svg';
import type { FirstAidContent } from '../../../../types/infoCenter';
import { MobileCareSection } from './MobileCareSection';
import { MobileInfoPopup } from './MobileInfoPopup';

interface MobileFirstAidPopupProps {
  content: FirstAidContent;
  onClose: () => void;
}

/**
 * First-aid popup over the Information Center (Figma firstaid/pop-up 1661:14476 and its copies).
 * Same content and icons as the desktop panel, stacked in one scrolling column.
 */
export function MobileFirstAidPopup({ content, onClose }: MobileFirstAidPopupProps) {
  return (
    <MobileInfoPopup title={content.title} onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-5.75 overflow-y-auto px-5 pt-3.5 pb-10">
        <MobileCareSection title="Step-by-Step Care" items={content.steps} text="step" ordered />
        <MobileCareSection title="DO’s" icon={doIcon} items={content.dos} text="advice" />
        <MobileCareSection title="DON’Ts" icon={dontIcon} items={content.donts} boldLabels={false} text="advice" />
      </div>
    </MobileInfoPopup>
  );
}

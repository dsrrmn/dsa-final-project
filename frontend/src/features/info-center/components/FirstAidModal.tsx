import doIcon from '../../../assets/info-center/care-do.svg';
import dontIcon from '../../../assets/info-center/care-dont.svg';
import { Modal } from '../../../components/Modal';
import type { FirstAidContent } from '../../../types/infoCenter';
import { CareList } from './CareList';
import { CareSection } from './CareSection';
import { FirstAidSteps } from './FirstAidSteps';
import { InfoPanel } from './InfoPanel';

interface FirstAidModalProps {
  content: FirstAidContent;
  onClose: () => void;
}

const TITLE_ID = 'first-aid-title';

/**
 * First-aid panel over the Information Center dashboard (Figma Information Center - firstaid/*).
 * Illustrated steps scroll on the left; DO's and DON'Ts sit on the right.
 * Clicks outside the panel reach the dashboard, so its header and links keep working.
 */
export function FirstAidModal({ content, onClose }: FirstAidModalProps) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted passThrough>
      <InfoPanel titleId={TITLE_ID} title={content.title} onClose={onClose} bodyClassName="pt-8.5 pr-9.25 pb-7.5 pl-9.25">
        <div className="flex min-h-0 flex-1 gap-8">
          <FirstAidSteps steps={content.steps} images={content.stepImages} />
          <div className="flex w-137.5 shrink-0 flex-col gap-9.75">
            <CareSection title="DO’s" icon={doIcon} className="min-h-0 flex-1 overflow-y-auto pr-5">
              <CareList items={content.dos} />
            </CareSection>
            <CareSection title="DON’Ts" icon={dontIcon} className="min-h-0 flex-1 overflow-y-auto pr-5">
              <CareList items={content.donts} />
            </CareSection>
          </div>
        </div>
      </InfoPanel>
    </Modal>
  );
}

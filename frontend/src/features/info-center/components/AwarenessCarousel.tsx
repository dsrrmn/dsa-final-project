import { useCallback, useState } from 'react';
import { AWARENESS_FACTS } from '../../../data/informationCenter';
import { useCarousel } from '../../../lib/useCarousel';
import { AwarenessFactSlide } from './AwarenessFactSlide';
import { AwarenessTitleSlide } from './AwarenessTitleSlide';
import { FactPanelModal } from './FactPanelModal';
import { SlideFrame } from './SlideFrame';

interface AwarenessCarouselProps {
  className?: string;
}

/**
 * Disaster Awareness carousel (Rectangle 84): a title slide, then one slide per fact.
 * Clicking a fact slide opens that hazard's facts pop-up; only one is open at a time.
 */
export function AwarenessCarousel({ className = '' }: AwarenessCarouselProps) {
  const { index, previous, next } = useCarousel(AWARENESS_FACTS.length + 1);
  /** 1-based fact number of the open panel, or null when none is open. */
  const [activePanel, setActivePanel] = useState<number | null>(null);
  const closePanel = useCallback(() => setActivePanel(null), []);

  const fact = index === 0 ? undefined : AWARENESS_FACTS[index - 1];
  const panelFact = activePanel === null ? undefined : AWARENESS_FACTS[activePanel - 1];

  return (
    <>
      <SlideFrame label="Disaster awareness facts" onPrevious={previous} onNext={next} className={`rounded-info ${className}`}>
        {fact ? <AwarenessFactSlide fact={fact} onOpen={() => setActivePanel(index)} /> : <AwarenessTitleSlide />}
      </SlideFrame>
      {panelFact && activePanel !== null && (
        <FactPanelModal fact={panelFact} onClose={closePanel} />
      )}
    </>
  );
}

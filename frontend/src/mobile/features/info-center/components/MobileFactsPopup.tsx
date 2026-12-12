import { Fragment } from 'react';
import type { MobileFacts } from '../../../data/infoCenter';
import { MobileInfoPopup } from './MobileInfoPopup';

interface MobileFactsPopupProps {
  facts: MobileFacts;
  onClose: () => void;
}

/** Lets a long link wrap after each "/" or "-", like the Figma text box. */
function BreakableUrl({ url }: { url: string }) {
  return url.split(/(?<=[/-])/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

/**
 * Educational facts popup (Figma 2554:10520 typhoon, 10548 flood, 10576 earthquake, 10604 fire,
 * 10633 landslide, 10661 volcanic): the photo, then the articles. The grey box scrolls.
 */
export function MobileFactsPopup({ facts, onClose }: MobileFactsPopupProps) {
  return (
    <MobileInfoPopup title={facts.popupTitle} onClose={onClose}>
      <div className="mx-5 my-3 flex min-h-0 flex-1 flex-col rounded-info bg-surface shadow-mobile-info-inset">
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6 m-type-body text-ink">
          <img
            src={facts.image}
            alt=""
            className="mx-auto h-mobile-facts-image-h w-full max-w-mobile-facts-image-w rounded-info object-cover"
          />
          {facts.articles.map((article, index) => (
            <section key={article.url} className={`flex flex-col gap-1 ${index > 0 ? 'mt-6' : 'mt-4'}`}>
              <h3 className="m-type-card-title">{article.title}</h3>
              <a href={article.url} target="_blank" rel="noreferrer" className="m-type-caption break-all text-primary underline">
                <BreakableUrl url={article.url} />
              </a>
              <p>{article.text}</p>
            </section>
          ))}
        </div>
      </div>
    </MobileInfoPopup>
  );
}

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

/** Educational facts popup (Figma educFacts/pop-up 1661:14938, 1661:14955, 1661:14972). The grey box scrolls. */
export function MobileFactsPopup({ facts, onClose }: MobileFactsPopupProps) {
  return (
    <MobileInfoPopup title={facts.popupTitle} onClose={onClose}>
      <div className="mx-5 my-4.25 flex min-h-0 flex-1 flex-col rounded-info bg-surface shadow-field">
        <div className="mt-5.25 mb-7.75 ml-4 min-h-0 flex-1 overflow-y-auto pr-3.25 text-xl leading-8.75 text-ink">
          {facts.articles.map((article, index) => (
            <section key={article.url} className={index > 0 ? 'mt-8.75' : undefined}>
              <h3 className="text-2xl leading-8.75 font-bold">{article.title}</h3>
              <a href={article.url} target="_blank" rel="noreferrer" className="underline">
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

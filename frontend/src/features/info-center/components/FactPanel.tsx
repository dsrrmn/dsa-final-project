import type { AwarenessFact } from '../../../types/infoCenter';

interface FactPanelProps {
  fact: AwarenessFact;
}

/**
 * Body of a disaster facts pop-up (Figma educfacts-*): key facts on the left,
 * the hazard photo above the further-reading links on the right.
 */
export function FactPanel({ fact }: FactPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 gap-4.75">
      <section
        aria-label="Key facts"
        className="min-w-0 flex-1 overflow-y-auto rounded-sheet bg-care pt-5.75 pr-7 pb-6 pl-8 shadow-field"
      >
        <ul className="list-disc pl-6 font-heading text-fact-panel text-ink">
          {fact.facts.map((item) => (
            <li key={item.label}>
              <strong className="font-bold">{item.label}:</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex w-135.5 shrink-0 flex-col gap-4.5">
        <div className="relative h-fact-photo shrink-0 overflow-hidden rounded-sheet">
          <img src={fact.panelImage} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 rounded-sheet shadow-field" />
        </div>
        <section
          aria-label="Learn more"
          className="min-h-0 flex-1 overflow-y-auto rounded-sheet bg-care px-8.25 pt-4.75 pb-5 shadow-field"
        >
          <ul className="flex flex-col gap-8.75 font-heading leading-8.75 text-ink">
            {fact.links.map((link) => (
              <li key={link.url}>
                <p className="font-bold">{link.title}</p>
                <a href={link.url} target="_blank" rel="noreferrer" className="break-all underline hover:text-primary">
                  {link.url}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

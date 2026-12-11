import type { GuideSection as GuideSectionData } from '../../../types/infoCenter';

interface GuideSectionProps {
  section: GuideSectionData;
}

/** Bold heading with its bullet points. */
export function GuideSection({ section }: GuideSectionProps) {
  return (
    <section>
      <h3 className="font-bold">{section.title}</h3>
      <ul className="list-disc pl-6">
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

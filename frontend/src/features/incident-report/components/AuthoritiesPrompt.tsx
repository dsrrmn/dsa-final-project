import { YesNoToggle } from './YesNoToggle';

interface AuthoritiesPromptProps {
  notified: boolean;
  onChange?: (notified: boolean) => void;
}

/** "Authorities Notified (Police / 911 / BFP)" box with its YES / NO switch (Figma 2066:18336). */
export function AuthoritiesPrompt({ notified, onChange }: AuthoritiesPromptProps) {
  return (
    <div className="flex items-center gap-form-col rounded-slide border border-review-label bg-card px-row-x py-row-y">
      <div className="flex flex-col gap-1">
        <h3 className="type-row-title font-bold text-navy">
          Authorities Notified (Police / 911 / BFP)
        </h3>
        <p className="type-caption text-subtitle-ink">Have you already contacted an emergency authority or rescue team?</p>
      </div>
      <span className="ml-auto">
        <YesNoToggle value={notified} onChange={onChange} />
      </span>
    </div>
  );
}

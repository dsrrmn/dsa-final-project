import type { FirstAidId, InfoTopic } from '../routes';

export type InfoTabKey = 'home' | InfoTopic;

export interface InfoTab {
  key: InfoTabKey;
  label: string;
  icon: string;
  /** Icon size from the Figma tab components (Component 35-41). */
  iconClass: string;
}

export interface WeatherUpdateSlide {
  id: string;
  label: string;
  headline: string;
  image: string;
  /** Agency the update comes from (PAGASA, PHIVOLCS), shown as "Source: …" on desktop. */
  source: string;
  /** Source page of a scraped update (PAGASA / PHIVOLCS); the headline links to it. */
  url?: string;
}

export interface AwarenessFact {
  id: string;
  /** Hazard name shown on the card. */
  title: string;
  /** Full-bleed card photo. */
  image: string;
  /** Photo in the facts pop-up. */
  panelImage: string;
  /** Pop-up title, e.g. "Typhoon Facts". */
  panelTitle: string;
  /** Key facts: a bold lead phrase, then the detail. */
  facts: readonly CareItem[];
  /** Further reading links under the photo. */
  links: readonly FactLink[];
  /** Start colour of the dark overlay; Figma alternates two navy shades. */
  tint: 'navy' | 'blue';
}

export interface FactLink {
  title: string;
  url: string;
}

export interface FirstAidProcedure {
  id: FirstAidId;
  label: string;
  icon: string;
  iconClass: string;
}

export interface GoBagItem {
  id: string;
  label: string;
}

export interface InfoHotline {
  id: string;
  /** Agency name, for the copy button's label and the hover tip. */
  name: string;
  number: string;
}

/** One bullet in a first-aid section: a bold lead phrase, then the detail. */
export interface CareItem {
  label: string;
  text: string;
}

export interface FirstAidContent {
  id: FirstAidId;
  title: string;
  steps: readonly CareItem[];
  /** One illustration per step, shown above it in the pop-up. */
  stepImages: readonly string[];
  dos: readonly CareItem[];
  donts: readonly CareItem[];
}

export type GuidePhase = 'before' | 'during' | 'after';

export interface GuideSection {
  title: string;
  items: readonly string[];
}

export interface GuidePhaseContent {
  /** Italic lead sentence shown above the sections on some guides. */
  intro?: string;
  sections: readonly GuideSection[];
}

export interface DisasterGuide {
  topic: InfoTopic;
  title: string;
  /** Top and bottom photos beside the text, per phase. */
  images: Record<GuidePhase, readonly [top: string, bottom: string]>;
  phases: Record<GuidePhase, GuidePhaseContent>;
}

import dswdLogo from '../assets/queue/sponsor-dswd.png';
import prcLogo from '../assets/queue/sponsor-prc.png';
import smFoundationLogo from '../assets/queue/sponsor-sm-foundation.png';
import donationBoxLogo from '../assets/queue/donation-box.png';
import type { QueueStatus } from '../types/dashboard';

/** Mock queue status from the After Typhoon banner (Figma 413:568). */
export const QUEUE_STATUS: QueueStatus = {
  line: 'Line 1',
  priority: 'Urgent',
  nowServing: '2025-01-00245',
  upNext: '2025-01-40937',
};

export interface QueueEntry {
  /** Unique key for the row. Live rows use the queue position; sample rows use a reference number. */
  reference: string;
  /** Household name shown in the public list and Now Serving (live data). Sample rows leave it out. */
  name?: string;
  /** Reference number from the live queue (public Queue list). */
  referenceNo?: string;
  prioritization: string;
  /** Priority for the pill (high / mid / low). Live rows only. */
  priority?: 'high' | 'mid' | 'low';
  /** Shown when the row is expanded (Figma 895:4947). */
  scheduleDate: string;
  scheduleTime: string;
  site: string;
  queueNumber: string;
}

/** Rows of the Queue list (Figma 352:282). The design repeats one sample row; the queue number counts up. */
export const QUEUE_ENTRIES: readonly QueueEntry[] = Array.from({ length: 12 }, (_, index) => ({
  reference: '2025-01-03492',
  prioritization: 'Neutral',
  scheduleDate: 'November 20, 2026',
  scheduleTime: '9:30 AM',
  site: 'Brgy. 8 - Baranggay Hall',
  queueNumber: String(index + 1),
}));

/** Sponsor code from the backend, e.g. "dswd", "redcross", "smfoundation". */
export type SponsorId = string;
/** Same groups as Inventory > Items; a sponsor item takes the category of the Inventory item it's linked to. */
export type DonationCategory = 'FOOD' | 'BEVERAGES' | 'MEDICAL' | 'RESCUE_GEAR' | 'MEDICINE' | 'OTHERS';

export const DONATION_CATEGORY_LABELS: Record<DonationCategory, string> = {
  FOOD: 'Food',
  BEVERAGES: 'Beverages',
  MEDICAL: 'Medical',
  RESCUE_GEAR: 'Rescue Gear',
  MEDICINE: 'Medicine',
  OTHERS: 'Others',
};

/** Older saved values (WATER, HYGIENE, SHELTER) mapped onto the Inventory groups, like the backend does. */
export function toDonationCategory(value: string | null | undefined): DonationCategory {
  const key = (value ?? '').trim().toUpperCase().replace(/ /g, '_');
  if (key in DONATION_CATEGORY_LABELS) return key as DonationCategory;
  if (key === 'WATER') return 'BEVERAGES';
  if (key === 'FOOD_AND_WATER') return 'FOOD';
  return 'OTHERS';
}

export interface DonatedItem {
  name: string;
  category: DonationCategory;
  quantity: number;
  /** Plural unit, e.g. "packs". Shown upper-case on the View All Goods cards. */
  unit: string;
}

export interface Sponsor {
  /** Database id (live sponsors only); the admin editor uses it. */
  dbId?: number;
  id: SponsorId;
  name: string;
  /** Line under the name in View All Goods (Figma 1354:6988). */
  description: string;
  logo: string;
  logoAlt: string;
  /** Logo box on the carousel slide (Figma Frame 43, 1221:5084). */
  logoClass: string;
  /** Logo box at the top of the Donated Relief Items popup (Figma 1340:4621 / 4668 / 4723), 25% larger. */
  popupLogoClass: string;
  items: readonly DonatedItem[];
}

/**
 * Sponsors on the carousel, in View All Goods and in the Donated Relief Items popups.
 * The live list comes from GET /api/sponsors (see useSponsors); this list is shown
 * while it loads and if the backend can't be reached.
 * Quantities follow the per-sponsor popups; the Figma View All Goods frame disagreed in
 * two places (First Aid 150 vs 120, SM total 900 vs 800) and Kath asked for totals that add up.
 */
export const SPONSORS: readonly Sponsor[] = [
  {
    id: 'dswd',
    name: 'DSWD',
    description: 'Department of Social Welfare and Development',
    logo: dswdLogo,
    logoAlt: 'Department of Social Welfare and Development',
    logoClass: 'mt-11.5 h-19.5 w-sponsor-logo',
    popupLogoClass: 'mt-14 h-24.5 w-72',
    items: [
      { name: 'Family Food Packs (Rice, Canned Goods, Coffee)', category: 'FOOD', quantity: 500, unit: 'packs' },
      { name: 'Complete Hygiene & Sanitation Kits', category: 'OTHERS', quantity: 200, unit: 'kits' },
      { name: 'Foldable Sleeping Mats & Blankets', category: 'OTHERS', quantity: 150, unit: 'sets' },
    ],
  },
  {
    id: 'redcross',
    name: 'Philippine Red Cross',
    description: 'Philippine Red Cross - Camarines Sur Chapter',
    logo: prcLogo,
    logoAlt: 'Philippine Red Cross',
    logoClass: 'mt-8.5 size-28.5',
    popupLogoClass: 'mt-4.5 size-36',
    items: [
      { name: 'Potable Drinking Water (6L Gallons)', category: 'BEVERAGES', quantity: 350, unit: 'gallons' },
      { name: 'Emergency First Aid & Trauma Kits', category: 'MEDICAL', quantity: 120, unit: 'kits' },
      { name: 'Thermal Rescue Blankets', category: 'OTHERS', quantity: 250, unit: 'pcs' },
    ],
  },
  {
    id: 'smfoundation',
    name: 'SM Foundation',
    description: 'SM Foundation Inc. - Operation Tulong Express',
    logo: smFoundationLogo,
    logoAlt: 'SM Foundation',
    logoClass: 'mt-11.5 h-19.5 w-sponsor-logo',
    popupLogoClass: 'mt-9.5 h-37.5 w-198.75',
    items: [
      { name: 'Kalinga Packs (5kg Rice & Noodles)', category: 'FOOD', quantity: 400, unit: 'packs' },
      { name: 'Multivitamins & Pediatric Medicine Packs', category: 'MEDICAL', quantity: 180, unit: 'boxes' },
      { name: 'Bottled Mineral Water (500ml x 24)', category: 'BEVERAGES', quantity: 220, unit: 'cases' },
    ],
  },
];

/** Units a sponsor donated (sum of its items). */
export const sponsorTotal = (sponsor: Sponsor): number => sponsor.items.reduce((sum, item) => sum + item.quantity, 0);

/** Units donated by every sponsor (View All Goods footer). */
export const allSponsorsTotal = (sponsors: readonly Sponsor[]): number =>
  sponsors.reduce((sum, sponsor) => sum + sponsorTotal(sponsor), 0);

/** Look of a sponsor (logo and logo sizes). Kept on the frontend; the backend sends only the data. */
export type SponsorStyle = Pick<Sponsor, 'logo' | 'logoAlt' | 'logoClass' | 'popupLogoClass'>;

/** Styles for the sponsors in the design, keyed by sponsor code. */
export const SPONSOR_STYLES: Readonly<Record<string, SponsorStyle>> = Object.fromEntries(
  SPONSORS.map(({ id, logo, logoAlt, logoClass, popupLogoClass }) => [id, { logo, logoAlt, logoClass, popupLogoClass }]),
);

/** Style for a sponsor added later in the database that has no logo in the app yet. */
export const sponsorStyle = (id: SponsorId, name: string): SponsorStyle =>
  SPONSOR_STYLES[id] ?? {
    logo: donationBoxLogo,
    logoAlt: name,
    logoClass: 'mt-11.5 size-19.5',
    popupLogoClass: 'mt-9.5 size-28',
  };

export type VulnerabilityId = 'pwd' | 'single-parent' | 'senior' | 'pregnant';

export interface Vulnerability {
  id: VulnerabilityId;
  label: string;
  /** Small line shown under the label once ticked. */
  hint: string;
  /** Upload link shown under the hint once ticked. */
  upload: string;
}

/** "Household Vulnerabilities" checkboxes in the Request popup (Figma 1540:4691, 1653:10652 / 10685 / 10704 / 10723), in grid order. */
export const VULNERABILITIES: readonly Vulnerability[] = [
  { id: 'pwd', label: 'PWD', hint: 'Upload PWD ID (required)', upload: 'Upload PWD ID' },
  { id: 'single-parent', label: 'Single Parent', hint: 'Upload Solo Parent ID (required)', upload: 'Upload Solo Parent ID' },
  { id: 'senior', label: 'Senior Citizen', hint: 'Upload Senior Citizen (required)', upload: 'Upload Senior Citizen ID' },
  { id: 'pregnant', label: 'Pregnant / Lactating', hint: 'Upload Medical Record (required)', upload: 'Upload Medical Record ID' },
];

/** Placeholder numbers on the "Request Submitted!" popup (Figma 1541:4831). */
export const REQUEST_SUBMITTED = {
  queueingNumber: '1',
  referenceNumber: '2025-XX-XXXXX',
} as const;

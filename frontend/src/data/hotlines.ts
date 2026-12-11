import lguBacacayLogo from '../assets/hotlines/lgu-bacacay.png';
import mdrrmoLogo from '../assets/hotlines/bacacay-mdrrmo.png';

import albayEmsLogo from '../assets/hotlines/albay-ems.png';
import bfpLogo from '../assets/hotlines/bfp.png';
import emergency911Logo from '../assets/hotlines/emergency-911.png';
import phoLogo from '../assets/hotlines/pho-albay.png';
import pnpLogo from '../assets/hotlines/pnp-logo.png';
import redCrossLogo from '../assets/hotlines/red-cross.png';
import type { HotlineAgency } from '../routes';
import type { HotlineEntry } from '../types/dashboard';

interface HotlineTabItem {
  key: HotlineAgency;
  label: string;
}

/** Tabs on the Hotlines page, in Figma order. */
export const HOTLINE_AGENCIES: readonly HotlineTabItem[] = [
  { key: 'police', label: 'Police' },
  { key: 'medical', label: 'Medical' },
  { key: 'fire', label: 'Fire' },
  { key: 'rescue', label: 'Rescue' },
  { key: 'barangay', label: 'Barangay' },
];

/**
 * Hotline cards per tab, copied from the Figma frames (Hotlines - POLICE, node 806:4795).
 */
export const HOTLINES: Record<HotlineAgency, readonly HotlineEntry[]> = {
  police: [
    { id: 'national-emergency', name: 'National Emergency Hotline', number: '911', logo: emergency911Logo },
    { id: 'bacacay-police', name: 'Bacacay Municipal Police Station', number: '0998-598-5935', logo: pnpLogo },
    { id: 'pnp-albay', name: 'PNP Albay Hotline', number: '0909 441 0630', logo: pnpLogo },
    { id: 'pnp-bacacay', name: 'PNP Bacacay Hotline', number: '0908 571 5110', logo: pnpLogo },
  ],
  medical: [
    { id: 'provincial-health-office', name: 'Provincial Health Office', number: '(052) 437 8150', logo: phoLogo },
    { id: 'red-cross', name: 'Philippine Red Cross', number: '0907-933-8303', logo: redCrossLogo },
    { id: 'albay-ems', name: 'Albay Emergency Medical Services', number: '0947-570-0332', logo: albayEmsLogo },
  ],
  fire: [
    { id: 'bfp-albay', name: 'BFP Albay Hotline', number: '(052) 481 5013', logo: bfpLogo },
    { id: 'bfp-bacacay', name: 'BFP Bacacay Hotline', number: '0917-524-0697', logo: bfpLogo },
  ],
  rescue: [
    { id: 'bacacay-mdrrmo', name: 'Bacacay MDRRMO', number: '0917-516-0037', logo: mdrrmoLogo },
  ],
  barangay: [
    { id: 'lgu-bacacay', name: 'LGU Bacacay', number: '0930-793-7842', logo: lguBacacayLogo },
    { id: 'bacacay-municipal-hall', name: 'Bacacay Municipal Hall', number: '(052) 558-3243', logo: lguBacacayLogo },
  ],
};

export function isHotlineAgency(value: string | undefined): value is HotlineAgency {
  return HOTLINE_AGENCIES.some((agency) => agency.key === value);
}

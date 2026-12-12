export interface SuggestedHotline {
  id: string;
  name: string;
  numbers: string;
  appliesTo: string;
}

/** "Suggested Emergency Hotlines (Bacacay & National)" on step 03.1. The last one spans the full row. */
export const SUGGESTED_HOTLINES: readonly SuggestedHotline[] = [
  {
    id: 'national',
    name: 'National Emergency Hotline',
    numbers: '911',
    appliesTo: 'Applicable for all life-threatening emergencies, urgent medical crises, and multi-agency rescues.',
  },
  {
    id: 'drrmo',
    name: 'Bacacay MDRRMO / Rescue',
    numbers: '0917-516-0037',
    appliesTo: 'Applicable for typhoons, flooding, landslides, earthquakes, and search-and-rescue operations.',
  },
  {
    id: 'pnp',
    name: 'Bacacay Municipal Police (PNP)',
    numbers: '0998-598-5935 / 0908-571-5110',
    appliesTo: 'Applicable for crimes in progress, physical threats, theft, disturbances, and traffic accidents.',
  },
  {
    id: 'bfp',
    name: 'BFP Bacacay',
    numbers: '0917-524-0697 / (052) 481-5013',
    appliesTo: 'Applicable for structural fires, grass/brush fires, gas leaks, and hazardous chemical spills.',
  },
  {
    id: 'barangay',
    name: 'LGU Bacacay / Municipal Hall',
    numbers: '0930-793-7842 / (052) 558-3243',
    appliesTo:
      'Applicable for neighborhood disputes, clogged drainage, downed branches, streetlights, and local barangay assistance.',
  },
];

/** Hazard tags on step 03.3. */
export const HAZARD_TAGS: readonly string[] = [
  'Trapped Individuals',
  'Blocked Road',
  'Downed Power Line',
  'Rising Flood Water',
  'Active fire/smoke',
];

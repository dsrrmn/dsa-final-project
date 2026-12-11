import tabHome from '../assets/info-center/tab-home.svg';
import tabTyphoon from '../assets/info-center/tab-typhoon.svg';
import tabVolcanic from '../assets/info-center/tab-volcanic.svg';
import tabLandslide from '../assets/info-center/tab-landslide.svg';
import tabFlood from '../assets/info-center/tab-flood.svg';
import tabEarthquake from '../assets/info-center/tab-earthquake.svg';
import tabFire from '../assets/info-center/tab-fire.svg';
import weatherRain from '../assets/info-center/weather-rain.jpg';
import weatherVolcanic from '../assets/info-center/weather-volcanic.jpg';
import weatherCyclone from '../assets/info-center/weather-cyclone.jpg';
import hazardTyphoon from '../assets/info-center/hazard-typhoon.jpg';
import hazardVolcano from '../assets/info-center/hazard-volcano.jpg';
import hazardLandslide from '../assets/info-center/hazard-landslide.jpg';
import hazardFlood from '../assets/info-center/hazard-flood.jpg';
import hazardEarthquake from '../assets/info-center/hazard-earthquake.jpg';
import hazardFire from '../assets/info-center/hazard-fire.jpg';
import factTyphoon from '../assets/info-center/facts/typhoon.jpg';
import factVolcanic from '../assets/info-center/facts/volcanic.jpg';
import factLandslide from '../assets/info-center/facts/landslide.jpg';
import factFlood from '../assets/info-center/facts/flood.jpg';
import factEarthquake from '../assets/info-center/facts/earthquake.jpg';
import factFire from '../assets/info-center/facts/fire.jpg';
import aidWounded from '../assets/info-center/aid-wounded.svg';
import aidBurns from '../assets/info-center/aid-burns.svg';
import aidBone from '../assets/info-center/aid-bone.svg';
import aidCpr from '../assets/info-center/aid-cpr.svg';
import aidChoking from '../assets/info-center/aid-choking.svg';
import type { FirstAidId } from '../routes';
import { HOTLINES } from './hotlines';
import type {
  AwarenessFact,
  CareItem,
  FactLink,
  FirstAidProcedure,
  GoBagItem,
  InfoHotline,
  InfoTab,
  WeatherUpdateSlide,
} from '../types/infoCenter';
import type { InfoTopic } from '../routes';

/** Navigation set C, in Figma order (Component 50). */
export const INFO_TABS: readonly InfoTab[] = [
  { key: 'home', label: 'Home', icon: tabHome, iconClass: 'size-11.25' },
  { key: 'typhoon', label: 'Typhoon', icon: tabTyphoon, iconClass: 'h-8.75 w-8.25' },
  { key: 'volcanic', label: 'Volcanic', icon: tabVolcanic, iconClass: 'h-9.75 w-12' },
  { key: 'landslide', label: 'Landslide', icon: tabLandslide, iconClass: 'h-10.5 w-10.25' },
  { key: 'flood', label: 'Flood', icon: tabFlood, iconClass: 'h-9.25 w-10.5' },
  { key: 'earthquake', label: 'Earthquake', icon: tabEarthquake, iconClass: 'size-11' },
  { key: 'fire', label: 'Fire', icon: tabFire, iconClass: 'size-10' },
];

/** The six Disaster Guidelines pages (Figma drop-down menu 2251:6743), listed in the top nav Information Center menu. */
export const GUIDE_MENU: readonly (InfoTab & { key: InfoTopic })[] = INFO_TABS.flatMap((tab) =>
  tab.key === 'home' ? [] : [{ ...tab, key: tab.key, label: tab.key === 'volcanic' ? 'Volcanic Eruption' : tab.label }],
);

/** Weather update carousel (Rectangle 82: Default, Variant2, Variant3). */
export const WEATHER_UPDATES: readonly WeatherUpdateSlide[] = [
  {
    id: 'rain',
    label: 'Weather Update',
    source: 'PAGASA',
    headline: 'Rainy weather conditions expected today',
    image: weatherRain,
  },
  {
    id: 'volcanic',
    label: 'Volcanic Activity',
    source: 'PHIVOLCS',
    headline: 'Phivolcs: Beware of possible Mayon lahar flow due to weather',
    image: weatherVolcanic,
  },
  {
    id: 'cyclone',
    label: 'Tropical Cyclones',
    source: 'PAGASA',
    headline: 'Typhoon Samuel exits PAR; amihan to bring strong winds, rough seas',
    image: weatherCyclone,
  },
];

export const AWARENESS_TITLE = 'Disaster Awareness and Educational Facts';

const TYPHOON_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: 'Warm-core, low-pressure systems that feed on ocean heat—typically needing sea surface temperatures above 26°C–27°C and forming at least ~5° from the equator.',
  },
  {
    label: 'Anatomy',
    text: 'A calm, low-pressure eye, a violent eyewall with the strongest winds and heaviest rain, and spiraling rainbands.',
  },
  {
    label: 'Biggest threats',
    text: 'Storm surges, inland flooding, and landslides often cause more deaths and damage than wind alone.',
  },
  {
    label: 'Rotation',
    text: 'Spins counterclockwise in the Northern Hemisphere and clockwise in the Southern Hemisphere.',
  },
  {
    label: 'Peak activity',
    text: 'Storms can form year-round in the western Pacific, though activity peaks around July–October.',
  },
  {
    label: 'Weakening over land',
    text: 'Typhoons lose strength rapidly once they make landfall or pass over cold ocean water because they lose their supply of warm moisture.',
  },
];

const TYPHOON_LINKS: readonly FactLink[] = [
  {
    title: 'What is the difference between a typhoon, cyclone, and hurricane?',
    url: 'https://gpm.nasa.gov/resources/faq/what-difference-between-typhoon-cyclone-and-hurricane',
  },
  {
    title: 'What Are Typhoons? Causes, Impacts and Solutions',
    url: 'https://climateimpactstracker.com/what-are-typhoons-causes-impacts-and-solutions',
  },
];

const VOLCANIC_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: "Volcanoes form when molten rock (magma), gases, and ash rise from deep beneath the Earth's crust through weak spots or tectonic plate boundaries.",
  },
  {
    label: 'Types of eruptions',
    text: 'Eruptions can be quiet and effusive (flowing lava) or sudden and explosive, blasting ash, rocks, and hot gases high into the sky.',
  },
  {
    label: 'Biggest threats',
    text: 'Pyroclastic flows (fast-moving currents of hot gas and volcanic matter), lahars (volcanic mudflows), and heavy ashfall pose the greatest dangers.',
  },
  {
    label: 'Ashfall hazard',
    text: 'Volcanic ash is not soft like wood ash—it consists of tiny, sharp fragments of rock and glass that can damage lungs, roofs, and vehicle engines.',
  },
  {
    label: 'Alert levels',
    text: 'PHIVOLCS uses a 6-level alert system from Alert Level 0 (Normal) up to Alert Level 5 (Hazardous Eruption in progress).',
  },
  {
    label: 'Volcanic lightning',
    text: 'Friction between colliding ash particles inside an eruption plume often generates intense lightning storms above the crater.',
  },
];

const VOLCANIC_LINKS: readonly FactLink[] = [
  { title: 'Introduction to Volcanoes', url: 'https://www.phivolcs.dost.gov.ph/introduction-to-volcanoes' },
  { title: 'Volcanoes - British Geological Survey', url: 'https://www.bgs.ac.uk/discovering-geology/earth-hazards/volcanoes/' },
];

const LANDSLIDE_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: 'Landslides occur when the downward pull of gravity on rock, soil, or debris becomes stronger than the friction and internal strength holding the slope together.',
  },
  {
    label: 'Common triggers',
    text: 'Heavy or prolonged rainfall, earthquakes, volcanic activity, and erosion at the base of a slope are the leading natural triggers.',
  },
  {
    label: 'Human factors',
    text: 'Excavating hillsides for roads or buildings, deforestation, and poor drainage can destabilize slopes and make slides far more likely.',
  },
  {
    label: 'Types of movement',
    text: 'Geologists classify landslides by how material moves downslope—including rock falls, topples, rotational or translational slides, and fast-moving debris flows.',
  },
  {
    label: 'Warning signs',
    text: 'Tilting trees or utility poles, new cracks in the ground or walls, bulging soil at the base of a slope, and sudden muddy stream water can signal an impending slide.',
  },
  {
    label: 'Deadly speed',
    text: 'While some slopes creep slowly over years, water-saturated debris flows and mudslides can rush down hillsides faster than a person can run.',
  },
];

const LANDSLIDE_LINKS: readonly FactLink[] = [
  { title: 'Introduction to Landslide', url: 'https://www.phivolcs.dost.gov.ph/introduction-to-landslide' },
  { title: 'Understanding landslides', url: 'https://www.bgs.ac.uk/discovering-geology/earth-hazards/landslides' },
];

const FLOOD_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: 'Floods happen when water overflows onto normally dry land—most often from intense monsoon or typhoon rainfall, overflowing rivers, coastal storm surges, or dam releases.',
  },
  {
    label: 'Types of floods',
    text: 'River floods rise gradually over hours or days, whereas flash floods strike within minutes of intense rain and carry fast, debris-filled currents.',
  },
  {
    label: 'Urban flooding',
    text: 'Concrete roads and buildings prevent rain from soaking into the soil, turning clogged drains and low-lying streets into fast-rising flood zones.',
  },
  {
    label: 'Hidden power',
    text: 'Just 15 centimeters (6 inches) of fast-moving water can knock an adult off their feet, and 30 to 60 centimeters can sweep away most vehicles.',
  },
  {
    label: 'Health hazards',
    text: 'Floodwater often mixes with sewage, sharp debris, chemicals, and downed power lines, creating serious risks of electrocution and waterborne diseases like leptospirosis.',
  },
  {
    label: 'Signal advisories',
    text: 'PAGASA issues color-coded Heavy Rainfall Warnings—Yellow (flooding possible), Orange (flooding threatening), and Red (severe flooding expected).',
  },
];

const FLOOD_LINKS: readonly FactLink[] = [
  { title: 'Floods', url: 'https://pagasa.dost.gov.ph/learning-tools/floods' },
  { title: 'Flood Safety Tips and Resources', url: 'https://www.weather.gov/safety/flood' },
];

const EARTHQUAKE_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: 'Earthquakes happen when stress builds up along faults and tectonic plate boundaries until rocks suddenly fracture and slip, releasing energy as seismic waves.',
  },
  {
    label: 'Focus vs. epicenter',
    text: 'The focus (hypocenter) is the underground point where the rock ruptures, while the epicenter is the point on the surface directly above it.',
  },
  {
    label: 'Magnitude vs. intensity',
    text: 'Magnitude measures the total energy released at the source, whereas intensity (rated on the PHIVOLCS Earthquake Intensity Scale) describes how strongly shaking is felt at a location.',
  },
  {
    label: 'Seismic waves',
    text: 'Primary (P) waves travel fastest through the Earth and arrive first, while slower Secondary (S) waves and surface waves cause the strongest structural shaking.',
  },
  {
    label: 'Secondary hazards',
    text: 'Strong quakes can trigger landslides, soil liquefaction (where saturated sand behaves like liquid), fires from ruptured lines, and tsunamis if the seafloor shifts.',
  },
  {
    label: 'Aftershocks',
    text: 'Smaller earthquakes called aftershocks frequently follow a major quake for days or weeks as the crust settles, and they can collapse already weakened structures.',
  },
];

const EARTHQUAKE_LINKS: readonly FactLink[] = [
  { title: 'Introduction to Earthquake', url: 'https://www.phivolcs.dost.gov.ph/introduction-to-earthquake' },
  {
    title: 'Earthquake | Definition, Causes, Effects, & Facts',
    url: 'https://www.britannica.com/science/earthquake-geology',
  },
];

const FIRE_FACTS: readonly CareItem[] = [
  {
    label: 'The fire triangle',
    text: 'A fire needs three elements to ignite and keep burning—fuel (combustible material), heat (an ignition source), and oxygen—and removing any one extinguishes it.',
  },
  {
    label: 'Rapid spread',
    text: 'House fires can double in size every 30 to 60 seconds, and a room can reach flashover—where every surface ignites at once—in under five minutes.',
  },
  {
    label: 'Deadly smoke',
    text: 'Thick smoke and toxic gases like carbon monoxide cause more fire deaths than flames themselves, quickly disorienting people and cutting off oxygen.',
  },
  {
    label: 'Extreme heat',
    text: 'Superheated air inside a burning building can exceed 600°C near the ceiling, scorching lungs in a single breath—which is why staying low to the floor is critical.',
  },
  {
    label: 'Common causes',
    text: 'Faulty electrical wiring, overloaded outlets, unattended cooking, candles, and liquefied petroleum gas (LPG) leaks are among the leading causes of residential fires.',
  },
  {
    label: 'Fire classes',
    text: 'Fires differ by fuel—ordinary combustibles (Class A), flammable liquids (Class B), electrical equipment (Class C)—and using water on grease or live electrical fires can make them worse.',
  },
];

const FIRE_LINKS: readonly FactLink[] = [
  { title: 'Home Fires | Ready.gov', url: 'https://www.ready.gov/home-fires' },
  { title: 'Fire Hazards - an overview', url: 'https://www.sciencedirect.com/topics/engineering/fire-hazards' },
];

/**
 * Hazard title cards that follow the title slide (Rectangle 84 Variant2-Variant7).
 * Clicking a card opens its facts pop-up (Figma educfacts-typhoon, educfacts-volcanic, ...).
 */
export const AWARENESS_FACTS: readonly AwarenessFact[] = [
  {
    id: 'typhoon',
    title: 'Typhoon',
    image: hazardTyphoon,
    panelImage: factTyphoon,
    panelTitle: 'Typhoon Facts',
    facts: TYPHOON_FACTS,
    links: TYPHOON_LINKS,
    tint: 'navy',
  },
  {
    id: 'volcano',
    title: 'Volcano',
    image: hazardVolcano,
    panelImage: factVolcanic,
    panelTitle: 'Volcanic Eruption Facts',
    facts: VOLCANIC_FACTS,
    links: VOLCANIC_LINKS,
    tint: 'blue',
  },
  {
    id: 'landslide',
    title: 'Landslide',
    image: hazardLandslide,
    panelImage: factLandslide,
    panelTitle: 'Landslide Facts',
    facts: LANDSLIDE_FACTS,
    links: LANDSLIDE_LINKS,
    tint: 'navy',
  },
  {
    id: 'flood',
    title: 'Flood',
    image: hazardFlood,
    panelImage: factFlood,
    panelTitle: 'Flood Facts',
    facts: FLOOD_FACTS,
    links: FLOOD_LINKS,
    tint: 'blue',
  },
  {
    id: 'earthquake',
    title: 'Earthquake',
    image: hazardEarthquake,
    panelImage: factEarthquake,
    panelTitle: 'Earthquake Facts',
    facts: EARTHQUAKE_FACTS,
    links: EARTHQUAKE_LINKS,
    tint: 'navy',
  },
  {
    id: 'fire',
    title: 'Fire',
    image: hazardFire,
    panelImage: factFire,
    panelTitle: 'Facts About Fire',
    facts: FIRE_FACTS,
    links: FIRE_LINKS,
    tint: 'blue',
  },
];

/** First aid buttons in Figma order (Component 15/Component 17). */
export const FIRST_AID_PROCEDURES: readonly FirstAidProcedure[] = [
  { id: 'wounded-bleeding', label: 'Wounded and bleeding', icon: aidWounded, iconClass: 'h-11.25 w-11' },
  { id: 'thermal-burns', label: 'Thermal burns', icon: aidBurns, iconClass: 'h-9.75 w-13' },
  { id: 'bone-fracture-sprains', label: 'Bone fracture & sprains', icon: aidBone, iconClass: 'h-10.75 w-11.25' },
  { id: 'hands-only-cpr', label: 'Hands-only CPR', icon: aidCpr, iconClass: 'h-11 w-11.75' },
  { id: 'choking', label: 'Choking', icon: aidChoking, iconClass: 'h-10 w-9.75' },
];

/** First aid button icons, keyed by the procedure slug from the API. */
export const FIRST_AID_ICONS: Readonly<Record<FirstAidId, { icon: string; iconClass: string }>> = {
  'wounded-bleeding': { icon: aidWounded, iconClass: 'h-11.25 w-11' },
  'thermal-burns': { icon: aidBurns, iconClass: 'h-9.75 w-13' },
  'bone-fracture-sprains': { icon: aidBone, iconClass: 'h-10.75 w-11.25' },
  'hands-only-cpr': { icon: aidCpr, iconClass: 'h-11 w-11.75' },
  'choking': { icon: aidChoking, iconClass: 'h-10 w-9.75' },
};

/** Emergency Go-Bag checklist, one array per column (Component 23). */
export const GO_BAG_COLUMNS: readonly (readonly GoBagItem[])[] = [
  [
    { id: 'water', label: 'Drinking Water' },
    { id: 'food', label: 'Non-Perishable Food' },
    { id: 'first-aid-kit', label: 'First Aid Kit' },
    { id: 'medications', label: 'Essential Medications' },
    { id: 'masks', label: 'Dust Masks' },
  ],
  [
    { id: 'flashlight', label: 'Flashlight' },
    { id: 'radio', label: 'Radio' },
    { id: 'power-bank', label: 'Power Bank' },
    { id: 'cash', label: 'Emergency Cash' },
    { id: 'clothes', label: 'Extra Clothes' },
  ],

  



  [
    { id: 'rope', label: 'Multi-Purpose Rope' },
    { id: 'documents', label: 'Personal Documents' },
    { id: 'sanitation', label: 'Sanitation Items' },
    { id: 'lighter', label: 'Lighter/Matches' },
    { id: 'goggles', label: 'Safety Goggles' },
  ],
  [
    { id: 'whistle', label: 'Emergency Whistle' },
    { id: 'batteries', label: 'Extra Batteries' },
    { id: 'blanket', label: 'Blanket' },
    { id: 'multi-tool', label: 'Multi-Tool' },
    { id: 'contact-list', label: 'Contact List' },
  ],
];
/** Number of columns in the Go-Bag checklist. */
export const GO_BAG_COLUMN_COUNT = 4;

/** Readiness shown in the Go-Bag ring: the share of checklist items ticked, e.g. "13%". */
export function goBagReadiness(checkedCount: number, totalItems: number): string {
  return `${totalItems === 0 ? 0 : Math.round((checkedCount / totalItems) * 100)}%`;
}

/** Emergency hotline tiles (Rectangle 245): four local numbers from the Emergency Hotlines page. */
const INFO_HOTLINE_IDS = ['lgu-bacacay', 'pnp-bacacay', 'bfp-bacacay', 'bacacay-mdrrmo'];
const ALL_HOTLINES = Object.values(HOTLINES).flat();
export const INFO_HOTLINES: readonly InfoHotline[] = INFO_HOTLINE_IDS.flatMap((id) => {
  const hotline = ALL_HOTLINES.find((entry) => entry.id === id);
  return hotline ? [{ id: hotline.id, name: hotline.name, number: hotline.number }] : [];
});

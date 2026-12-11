import burns1 from '../assets/info-center/first-aid/burns-1.jpg';
import burns2 from '../assets/info-center/first-aid/burns-2.jpg';
import burns3 from '../assets/info-center/first-aid/burns-3.jpg';
import choking1 from '../assets/info-center/first-aid/choking-1.jpg';
import choking2 from '../assets/info-center/first-aid/choking-2.jpg';
import choking3 from '../assets/info-center/first-aid/choking-3.jpg';
import cpr1 from '../assets/info-center/first-aid/cpr-1.jpg';
import cpr2 from '../assets/info-center/first-aid/cpr-2.jpg';
import cpr3 from '../assets/info-center/first-aid/cpr-3.jpg';
import fracture1 from '../assets/info-center/first-aid/fracture-1.jpg';
import fracture2 from '../assets/info-center/first-aid/fracture-2.jpg';
import fracture3 from '../assets/info-center/first-aid/fracture-3.jpg';
import wounded from '../assets/info-center/first-aid/wounded-1.jpg';
import type { CareItem, FirstAidContent } from '../types/infoCenter';

// Wounded and bleeding
const BLEEDING_STEPS: readonly CareItem[] = [
  {
    label: 'Stop the bleeding',
    text: 'Apply firm, direct pressure with a clean cloth or gauze; stack another layer on top if blood soaks through without removing the first. Raise an injured arm or leg above heart level if possible, and wash hands before and after care.',
  },
  {
    label: 'Clean the wound',
    text: "Once bleeding stops, gently wash with mild soap and warm water, then rinse thoroughly so soap doesn't irritate the cut.",
  },
  {
    label: 'Protect & dress',
    text: 'Apply antibiotic cream and cover with a sterile bandage. Change the bandage if it gets wet, dirty, or soaked through (or roughly 2–3 times per week / daily for routine care), softening stuck gauze with warm water or saline instead of yanking it off.',
  },
];

const BLEEDING_DOS: readonly CareItem[] = [
  { label: 'Wash up first', text: 'Wash your hands (or put on gloves) before and after treating the wound.' },
  { label: 'Layer extra gauze', text: 'Stack another clean cloth or gauze on top if blood soaks through the first layer.' },
  { label: 'Soften stuck bandages', text: 'Use warm water or sterile saline to loosen gauze before removing it.' },
  { label: 'Keep it clean and dry', text: 'Change the dressing whenever it gets wet, dirty, or soaked through.' },
];

const BLEEDING_DONTS: readonly CareItem[] = [
  {
    label: 'Avoid tissue damage',
    text: 'Do not use hydrogen peroxide, rubbing alcohol, or iodine on open wounds, as they can harm healthy tissue.',
  },
  {
    label: 'Skip blood-thinning painkillers',
    text: 'Avoid aspirin or ibuprofen if bleeding is active, as they can interfere with clotting.',
  },
  {
    label: 'Limit tourniquets',
    text: "Do not use a tourniquet unless bleeding is severe and won't stop with direct pressure.",
  },
];

// Thermal burns
const BURNS_STEPS: readonly CareItem[] = [
  {
    label: 'Cool the burn',
    text: 'Hold the burned area under cool (not cold) running water for at least 20 minutes, or apply a clean, cool, wet cloth. Gently remove rings, watches, or tight clothing near the area before it swells.',
  },
  {
    label: 'Cover it loosely',
    text: 'After cooling, cover the burn with a sterile non-stick dressing or clean plastic wrap laid loosely on top, so it stays clean without pressing on the injured skin.',
  },
  {
    label: 'Know when to get help',
    text: "Go to a health facility right away if the burn is larger than the person's palm, looks white, leathery, or charred, or is on the face, hands, feet, groin, or a major joint.",
  },
];

const BURNS_DOS: readonly CareItem[] = [
  { label: 'Move away from the heat', text: 'Get the person away from the source of the burn once it is safe to do so.' },
  { label: 'Keep the person warm', text: 'Cover unburned areas with a blanket to prevent chills while cooling the burn.' },
  { label: 'Ease the pain', text: 'Give paracetamol or ibuprofen as directed on the label if needed.' },
  { label: 'Watch for infection', text: 'See a doctor if redness, swelling, pus, or fever develops.' },
];

const BURNS_DONTS: readonly CareItem[] = [
  {
    label: 'Skip home remedies',
    text: 'Do not put ice, butter, toothpaste, oil, or egg white on a burn, as they trap heat or damage the skin and raise the risk of infection.',
  },
  { label: 'Leave blisters alone', text: 'Do not pop blisters, as they protect the skin underneath from infection.' },
  {
    label: "Don't pull stuck clothing",
    text: 'Do not remove clothing that is stuck to the burn; cut around it instead.',
  },
];

// Bone fracture & sprains
const FRACTURE_STEPS: readonly CareItem[] = [
  {
    label: 'Keep it still',
    text: 'Support the injured part in the position you found it. Immobilize it with a splint made from a board, magazine, or rolled newspaper, padded and tied above and below the injury.',
  },
  {
    label: 'Reduce swelling',
    text: 'Apply an ice pack or cold compress wrapped in a cloth for up to 20 minutes at a time, and raise the injured limb above heart level if this does not cause pain.',
  },
  {
    label: 'Get medical care',
    text: 'Bring the person to a health facility if the limb looks bent or deformed, a bone breaks the skin, or they feel numbness or cannot put weight on it.',
  },
];

const FRACTURE_DOS: readonly CareItem[] = [
  { label: 'Check circulation', text: 'Make sure fingers or toes below the injury stay warm, pink, and able to move.' },
  { label: 'Cover open wounds', text: 'Place a clean dressing over any wound near the injury before splinting.' },
  { label: 'Use a sling for arms', text: 'Support an injured arm against the chest with a triangular bandage or cloth.' },
  { label: 'Rest the joint', text: 'For a sprain, rest it and use an elastic bandage for the first 48 hours.' },
];

const FRACTURE_DONTS: readonly CareItem[] = [
  { label: "Don't straighten it", text: 'Do not try to realign a bent limb or push a bone back under the skin.' },
  {
    label: "Don't move the person needlessly",
    text: 'If a neck, back, or hip injury is suspected, keep them still and call for help.',
  },
  {
    label: 'Avoid heat early on',
    text: 'Do not apply heat, massage, or liniment in the first 48 hours, as they can increase swelling.',
  },
];

// Hands-only CPR
const CPR_STEPS: readonly CareItem[] = [
  {
    label: 'Check and call',
    text: 'Make sure the area is safe, then tap the person and shout. If they do not respond and are not breathing normally, call 911 (or have someone call) and send for an AED.',
  },
  {
    label: 'Push hard and fast',
    text: 'Place the heel of one hand on the center of the chest and the other hand on top. Push straight down at least 5 cm (2 inches), 100–120 times a minute, letting the chest rise fully after each push.',
  },
  {
    label: 'Keep going',
    text: 'Do not stop until an AED is ready, trained help takes over, or the person starts breathing normally. Switch with another rescuer every 2 minutes if you can.',
  },
];

const CPR_DOS: readonly CareItem[] = [
  { label: 'Use a firm surface', text: 'Lay the person on their back on the floor or another hard surface.' },
  { label: 'Lock your elbows', text: 'Keep your arms straight and your shoulders directly above your hands.' },
  { label: 'Keep a steady beat', text: 'Push to the beat of a song at about 100–120 beats per minute.' },
  { label: 'Use an AED right away', text: 'Turn it on and follow its voice prompts as soon as it arrives.' },
];

const CPR_DONTS: readonly CareItem[] = [
  {
    label: "Don't pause for long",
    text: 'Do not stop compressions for more than 10 seconds, even to check for a pulse.',
  },
  {
    label: "Don't lean on the chest",
    text: 'Do not rest your weight on the chest between pushes; let it rise fully.',
  },
  {
    label: "Don't hold back",
    text: 'Do not wait out of fear of hurting the person; doing CPR is far better than doing nothing.',
  },
];

// Choking
const CHOKING_STEPS: readonly CareItem[] = [
  {
    label: 'Confirm choking',
    text: 'Ask “Are you choking?” If the person can cough hard or speak, let them keep coughing. Act if they cannot speak, breathe, or cough, or are clutching their throat.',
  },
  {
    label: 'Back blows and abdominal thrusts',
    text: 'Lean the person forward and give up to 5 firm blows between the shoulder blades. Then stand behind them, place a fist just above the navel, and give up to 5 quick inward and upward thrusts. Repeat until the object comes out.',
  },
  {
    label: 'If they collapse',
    text: 'Lower the person to the ground, call 911, and start CPR. Look in the mouth and remove the object only if you can see it.',
  },
];

const CHOKING_DOS: readonly CareItem[] = [
  { label: 'Call for help', text: 'Have someone call 911 while you give first aid.' },
  {
    label: 'Adjust for pregnancy',
    text: 'For pregnant or large people, give chest thrusts on the breastbone instead.',
  },
  {
    label: 'Help yourself if alone',
    text: 'Thrust your upper abdomen against the back of a chair or a counter edge.',
  },
  {
    label: 'Get checked afterward',
    text: 'See a doctor after abdominal thrusts, as they can cause internal injury.',
  },
];

const CHOKING_DONTS: readonly CareItem[] = [
  {
    label: "Don't interrupt strong coughing",
    text: 'Do not give blows or thrusts while the person can still cough forcefully.',
  },
  {
    label: 'No blind finger sweeps',
    text: 'Do not put your fingers in the mouth to search for an object you cannot see.',
  },
  {
    label: 'Not for infants',
    text: 'Do not give abdominal thrusts to babies under 1 year; use back blows and chest thrusts instead.',
  },
];

/**
 * First-aid modal content, in the dashboard button order. Each procedure has its own step
 * illustrations (Figma firstaid/info instances); Wounded and bleeding shows one picture for all three steps.
 */
export const FIRST_AID_CONTENT: readonly FirstAidContent[] = [
  {
    id: 'wounded-bleeding',
    title: 'Wounded and bleeding',
    steps: BLEEDING_STEPS,
    dos: BLEEDING_DOS,
    donts: BLEEDING_DONTS,
    stepImages: [wounded, wounded, wounded],
  },
  {
    id: 'thermal-burns',
    title: 'Thermal burns',
    steps: BURNS_STEPS,
    dos: BURNS_DOS,
    donts: BURNS_DONTS,
    stepImages: [burns1, burns2, burns3],
  },
  {
    id: 'bone-fracture-sprains',
    title: 'Bone fracture & sprains',
    steps: FRACTURE_STEPS,
    dos: FRACTURE_DOS,
    donts: FRACTURE_DONTS,
    stepImages: [fracture1, fracture2, fracture3],
  },
  {
    id: 'hands-only-cpr',
    title: 'Hands-only CPR',
    steps: CPR_STEPS,
    dos: CPR_DOS,
    donts: CPR_DONTS,
    stepImages: [cpr1, cpr2, cpr3],
  },
  {
    id: 'choking',
    title: 'Choking',
    steps: CHOKING_STEPS,
    dos: CHOKING_DOS,
    donts: CHOKING_DONTS,
    stepImages: [choking1, choking2, choking3],
  },
];

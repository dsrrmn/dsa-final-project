import earthquakeAfterBottom from '../assets/info-center/guides/earthquake-after-bottom.webp';
import earthquakeAfterTop from '../assets/info-center/guides/earthquake-after-top.webp';
import earthquakeBeforeBottom from '../assets/info-center/guides/earthquake-before-bottom.webp';
import earthquakeBeforeTop from '../assets/info-center/guides/earthquake-before-top.webp';
import earthquakeDuringBottom from '../assets/info-center/guides/earthquake-during-bottom.webp';
import earthquakeDuringTop from '../assets/info-center/guides/earthquake-during-top.webp';
import fireAfterBottom from '../assets/info-center/guides/fire-after-bottom.webp';
import fireAfterTop from '../assets/info-center/guides/fire-after-top.webp';
import fireBeforeBottom from '../assets/info-center/guides/fire-before-bottom.webp';
import fireBeforeTop from '../assets/info-center/guides/fire-before-top.webp';
import fireDuringBottom from '../assets/info-center/guides/fire-during-bottom.webp';
import fireDuringTop from '../assets/info-center/guides/fire-during-top.webp';
import floodAfterBottom from '../assets/info-center/guides/flood-after-bottom.webp';
import floodAfterTop from '../assets/info-center/guides/flood-after-top.webp';
import floodBeforeBottom from '../assets/info-center/guides/flood-before-bottom.webp';
import floodBeforeTop from '../assets/info-center/guides/flood-before-top.webp';
import floodDuringBottom from '../assets/info-center/guides/flood-during-bottom.webp';
import floodDuringTop from '../assets/info-center/guides/flood-during-top.webp';
import landslideAfterBottom from '../assets/info-center/guides/landslide-after-bottom.webp';
import landslideAfterTop from '../assets/info-center/guides/landslide-after-top.webp';
import landslideBeforeBottom from '../assets/info-center/guides/landslide-before-bottom.webp';
import landslideBeforeTop from '../assets/info-center/guides/landslide-before-top.webp';
import landslideDuringBottom from '../assets/info-center/guides/landslide-during-bottom.webp';
import landslideDuringTop from '../assets/info-center/guides/landslide-during-top.webp';
import typhoonAfterBottom from '../assets/info-center/guides/typhoon-after-bottom.webp';
import typhoonAfterTop from '../assets/info-center/guides/typhoon-after-top.webp';
import typhoonBeforeBottom from '../assets/info-center/guides/typhoon-before-bottom.webp';
import typhoonBeforeTop from '../assets/info-center/guides/typhoon-before-top.webp';
import typhoonDuringBottom from '../assets/info-center/guides/typhoon-during-bottom.webp';
import typhoonDuringTop from '../assets/info-center/guides/typhoon-during-top.webp';
import volcanicAfterBottom from '../assets/info-center/guides/volcanic-after-bottom.webp';
import volcanicAfterTop from '../assets/info-center/guides/volcanic-after-top.webp';
import volcanicBeforeBottom from '../assets/info-center/guides/volcanic-before-bottom.webp';
import volcanicBeforeTop from '../assets/info-center/guides/volcanic-before-top.webp';
import volcanicDuringBottom from '../assets/info-center/guides/volcanic-during-bottom.webp';
import volcanicDuringTop from '../assets/info-center/guides/volcanic-during-top.webp';
import type { DisasterGuide, GuideSection } from '../types/infoCenter';

/** A guide section with one bullet. */
const s = (title: string, item: string): GuideSection => ({ title, items: [item] });

/**
 * Disaster guides copied from the Figma guide components (Typhoon, Volcanic, Landslide,
 * Flood, Earthquake, Fire). Text from node 2251-*. Each phase's photo column comes from
 * Figma 2338:5933-6262, cut into a top and a bottom image that stack to the full column.
 */
export const DISASTER_GUIDES: readonly DisasterGuide[] = [
  {
    topic: 'typhoon',
    title: 'Typhoon Guide',
    images: {
      before: [typhoonBeforeTop, typhoonBeforeBottom],
      during: [typhoonDuringTop, typhoonDuringBottom],
      after: [typhoonAfterTop, typhoonAfterBottom],
    },
    phases: {
      before: {
        sections: [
          {
            title: 'Talk to your family about typhoons',
            items: [
              'Spend time together talking about typhoons, why they occur and explain the potential dangers they pose. Make sure everyone knows what to do and where to go if a typhoon strikes.',
            ],
          },
          {
            title: 'Practice your safety plan',
            items: [
              'Choose the safest shelter for all family members. Prepare an "emergency kit" that includes essential items such as non-perishable food, water, medication, a first-aid kit, flashlights, batteries, and important documents. If your house is not strong enough to withstand the storm\'s intensity, you should either evacuate voluntarily or follow evacuation orders from local authorities.',
              'In rural areas: Elevate valuables, store important documents in the safest place, reinforce your home, move vehicles to higher ground, check and prepare a contingency plan for evacuation when ordered by local authorities (it advised to evacuate voluntarily to a safer location). Take advantage of any spare time to harvest agricultural products.',
            ],
          },
          {
            title: 'Know your risk',
            items: [
              'Understand specific typhoon risks in your community, such as the likelihood of typhoons or severe thunderstorms. Stay informed by monitoring weather forecasts and learn about local alert systems so you can receive timely warnings. Save emergency phone numbers for rescue and assistance when needed.',
            ],
          },
          {
            title: 'Trim trees',
            items: [
              'Regularly trim trees and remove dead branches to reduce the risk of them falling during a storm. Secure outdoor items that could be picked up by strong winds and become dangerous projectiles.',
            ],
          },
          {
            title: 'Reinforce your home',
            items: [
              'Consider installing storm shutters or boarding up windows to protect them from high winds and flying debris. Ensure your roof is in good condition and check for areas that may need reinforcing.',
            ],
          },
          {
            title: 'Keep documents safe',
            items: [
              'Store any important papers, like ID papers, elevated above any potential flood lines or in something that can protect against water damage.',
            ],
          },
        ],
      },
      during: {
        sections: [
          {
            title: 'Listen to local authorities',
            items: [
              'Tune into your local news or radio station for weather updates and official advice. If you are advised to evacuate, grab your emergency kit and ID papers immediately. If first responders have set up barricades, do not try to pass them – they have been set up to safely direct people around dangerous areas.',
            ],
          },
          {
            title: 'Seek shelter immediately',
            items: [
              'If a storm is approaching, get inside as soon as possible. Move to your predetermined safe area in your home. Avoid windows, doors, and any objects that could break or be blown around by strong winds.',
            ],
          },
          {
            title: 'Avoid using electrical appliances',
            items: [
              'Unplug electrical devices to protect them from power surges. Avoid using landline phones, electrical appliances, and plumbing (such as taking a shower) during a storm to reduce the risk of electrocution from lightning.',
            ],
          },
          {
            title: 'Stay indoors and away from windows',
            items: [
              'Do not venture outside until the storm has passed. Even if it seems to have calmed down, there could be a second wave of severe weather. If you are caught outside, avoid open fields, trees, and metal objects.',
            ],
          },
          {
            title: 'Do not let your child leave the safe area',
            items: [
              'Supervise closely and remind your child not to go outside or play outdoors during a storm. If they are caught outside, avoid taking shelter under trees, utility poles, or unstable objects to prevent accidents from falling structures, flying debris, or electric shocks. Do not go near or step on fallen power lines or utility poles. Do not attempt to cross fallen trees blocking the road as they may have live wires caught in them.',
            ],
          },
          {
            title: 'Secure your home',
            items: [
              'If you need to evacuate, unplug appliances and turn-off electricity, gas, and water supplies if you have enough time and can do so safely.',
            ],
          },
          {
            title: 'Update your loved ones',
            items: ['As soon as it is safe, check in with family members or friends to let them know you are okay.'],
          },
        ],
      },
      after: {
        sections: [
          {
            title: 'Listen for updates',
            items: [
              'Stay tuned to local authorities for updates and only return home when it is declared safe. Continue to monitor the situation for any additional threats or changes in weather conditions.',
            ],
          },
          {
            title: 'Clean up safely',
            items: [
              'Check your home and appliances, especially electrical devices, before use. Wear protective gear, such as gloves and boots, while cleaning up debris. Be cautious of sharp objects, exposed wires, and other hazards. If your home has been water-damaged, begin drying it out as soon as possible to prevent mold growth.',
            ],
          },
          {
            title: 'Keep food and water safe',
            items: [
              'After a typhoon, food and water sources might be contaminated. Discard any perishable food that was not kept cold. If there is a concern about water quality, boil it for at least three minutes before drinking or cooking. Keep food and water covered to prevent further contamination.',
            ],
          },
          {
            title: "Look after your family's health",
            items: [
              'Typhoons can lead to unsanitary conditions, increasing the risk of illness. Ensure that your family, especially children, practices good hygiene by washing hands frequently. If anyone shows signs of illness, seek medical attention promptly.',
            ],
          },
        ],
      },
    },
  },
  {
    topic: 'volcanic',
    title: 'Volcanic Eruption Guide',
    images: {
      before: [volcanicBeforeTop, volcanicBeforeBottom],
      during: [volcanicDuringTop, volcanicDuringBottom],
      after: [volcanicAfterTop, volcanicAfterBottom],
    },
    phases: {
      before: {
        sections: [
          s('Know your volcanic hazard zone', 'Check official PHIVOLCS hazard maps to know if your home or school is within a permanent danger zone, lahar path, or ashfall-prone area. Identify designated evacuation centers and safe routes away from river valleys and low-lying gullies.'),
          s('Identify respiratory-vulnerable family members', 'Keep extra bronchodilator inhalers, nebulizer supplies, and allergy medications ready for family members with asthma, bronchitis, or heart conditions. Know the nearest medical facility equipped for respiratory emergencies.'),
          s('Prepare an ashfall emergency kit', 'Pack N95 dust masks, protective goggles, non-perishable food, clean drinking water, flashlights, extra batteries, a battery-powered radio, and essential medications. Keep important documents inside sealed waterproof pouches.'),
          s('Discuss a family evacuation plan', 'Talk to your family about volcanic hazards and establish a clear communication plan in case cell networks fail. Agree on a meeting point outside the danger zone and assign roles for assisting children, elderly relatives, and pets.'),
          s('Protect your home and water supply', 'Cover open water tanks, wells, and containers tightly to prevent ash contamination. Prepare plastic sheets, damp towels, and masking tape to seal doors, windows, and vents against fine volcanic ash.'),
          s('Secure vehicles and livestock', "Keep your vehicle's fuel tank full and park it inside a covered garage to protect the engine from abrasive ash. Move farm animals and livestock to covered shelters with sufficient food and clean water."),
          s('Prepare alternative lighting and power', 'Fully charge power banks and keep solar lamps or battery-operated lanterns ready, as heavy ashfall and volcanic lightning frequently cause widespread power outages.'),
          s('Coordinate community alert channels', 'Save hotlines for your local DRRMO, barangay hall, and PHIVOLCS monitoring station, and join official community messaging groups for real-time evacuation notices.'),
        ],
      },
      during: {
        sections: [
          s('Stay indoors and seal openings', 'Close all windows, doors, and ventilation dampers immediately when ashfall begins. Place damp towels at the bottom gaps of doors and windows to keep fine ash from entering your home.'),
          s('Wear proper respiratory and eye protection', 'Put on an N95 mask or a damp cloth over your nose and mouth, and wear protective goggles instead of contact lenses. Wear long-sleeved shirts and pants to protect your skin from irritation.'),
          s('Listen to official PHIVOLCS advisories', 'Tune in to local radio, television, or official LGU announcements for alert level updates and evacuation orders. Follow mandatory evacuation instructions immediately if pyroclastic flows or lahars threaten your area.'),
          s('Avoid driving during heavy ashfall', 'Stay off the roads because volcanic ash reduces visibility to near zero, makes roads slippery, and can clog and stall vehicle engines. If you are caught driving, pull over safely, turn off the engine, and stay inside the car.'),
          s('Keep roof drains and gutters clear safely', 'Monitor heavy ash accumulation on flat or weak roofs, as wet ash becomes extremely heavy and can cause roofs to collapse. Do not climb onto a slippery roof during active ashfall or lightning storms.'),
          s('Avoid low-lying river valleys and bridges', "Stay away from river channels and bridges near the volcano, even if it is not raining in your area—heavy rain on the volcano's upper slopes can trigger sudden, fast-moving lahar flows."),
          s('Conserve clean indoor air', 'Avoid smoking, burning candles, or using gas stoves indoors without ventilation, as these add harmful fumes to an already sealed room.'),
          s('Keep pets and small animals indoors', 'Bring dogs, cats, and caged animals inside the house or a covered utility room, and ensure their food and water bowls are protected from falling ash.'),
        ],
      },
      after: {
        sections: [
          s('Wait for official clearance before going outside', 'Remain indoors until local authorities announce that the ashfall has ended and it is safe to step out. Continue monitoring updates for possible secondary eruptions or lahar warnings during rain.'),
          s('Wear protective gear when cleaning ash', 'Put on an N95 mask, goggles, gloves, and closed shoes before sweeping. Lightly spray water on the ash first to prevent clouds of dust from rising back into the air while you sweep or shovel.'),
          s('Clear roofs and rain gutters carefully', 'Gently remove thick ash from your roof and gutters using a sturdy ladder and non-slip footwear to prevent structural damage. Do not wash heavy ash down drains or canals, as wet ash hardens like cement and clogs pipes.'),
          s('Inspect food and drinking water safety', 'Make sure stored water and food supplies were not contaminated by volcanic ash before consuming them. Wash fruits and vegetables thoroughly with clean water, and boil tap water if health officials advise it.'),
          s('Clean vehicle and aircon filters before use', 'Do not operate air conditioners, electric fans, or vehicle engines until their air filters have been cleaned or replaced. Gently wash ash off your vehicle with water rather than wiping it dry to avoid scratching glass and paint.'),
          s('Prevent ash from clogging household drains', 'Disconnect roof downspouts from underground drainage pipes before washing your roof so heavy volcanic ash does not block street drains.'),
          s('Monitor persistent respiratory or eye symptoms', 'Consult a doctor or health center if anyone experiences ongoing coughing, difficulty breathing, or red, irritated eyes days after the ash has cleared.'),
          s('Inspect sheds and animal shelters before entry', 'Check garage roofs, animal pens, and fences for sagging or cracks caused by heavy ash before allowing people or animals underneath.'),
        ],
      },
    },
  },
  {
    topic: 'landslide',
    title: 'Landslide Guide',
    images: {
      before: [landslideBeforeTop, landslideBeforeBottom],
      during: [landslideDuringTop, landslideDuringBottom],
      after: [landslideAfterTop, landslideAfterBottom],
    },
    phases: {
      before: {
        sections: [
          s('Identify landslide-prone areas', 'Learn if your home is located on a steep slope, near a mountain base, or beside a riverbank where soil erosion commonly occurs. Observe where rainwater naturally flows and collects during heavy storms.'),
          s('Watch for early warning signs', 'Inspect your surroundings for new cracks in the ground, leaning trees or utility poles, bulging walls, and doors or windows that suddenly stick. Report unusual ground movement or muddy stream water to barangay officials immediately.'),
          s('Plan a safe family evacuation route', 'Establish a quick escape path leading away from steep slopes and narrow valleys toward higher, stable ground. Practice walking this route with your family, including at night, so everyone knows where to go.'),
          s('Prepare a grab-and-go emergency bag', 'Pack a bag with flashlights, a whistle, a first-aid kit, bottled water, ready-to-eat food, extra clothes, and important IDs in a waterproof pouch. Store the bag near your main exit for fast access.'),
          s('Maintain clean drainage canals and gutters', 'Clear dry leaves, trash, and mud from canals and gutters so rainwater drains smoothly away from slopes. Plant deep-rooted native trees and shrubs on embankments to help hold the soil in place.'),
          s('Install flexible water and gas pipe fittings', 'Ask a plumber to use flexible pipe connections for water and gas lines entering your home to reduce the risk of broken pipes and leaks if minor ground shifting occurs.'),
          s('Learn basic first aid and emergency signaling', 'Teach family members basic wound care and how to use a whistle or flashlight to signal for help if roads are blocked by debris.'),
        ],
      },
      during: {
        sections: [
          s('Evacuate immediately if you sense danger', 'Leave your home at once if you hear loud rumbling sounds, cracking trees, or rolling rocks—these indicate an active landslide. Do not wait to pack belongings; prioritize your safety above property.'),
          s('Move sideways away from the landslide path', 'Run toward higher, solid ground away from the path of falling mud and debris rather than running straight downhill. Stay clear of rivers, creeks, and low gullies where mudflows concentrate.'),
          s('Stay awake and alert during heavy night rains', 'Many fatal landslides happen at night while residents are asleep during prolonged rainfall. Assign family members to take turns monitoring rainfall intensity and barangay alerts overnight.'),
          s('Protect yourself if trapped indoors', 'If escape is not possible, move to an upper floor or the room farthest from the hillside. Curl into a tight ball under a sturdy table and protect your head and neck with your arms or pillows.'),
          s('Exercise caution when driving near slopes', 'Watch the road ahead for cracked pavement, mud, falling rocks, and damaged bridges. Never attempt to drive across a road covered in flowing mud or deep water.'),
          s('Stay away from steep cliffs and embankments', 'When traveling along mountain roads during heavy rain, watch out for falling boulders and never park your vehicle beneath steep cliffs or overhangs.'),
          s('Listen for loud roaring sounds upstream', 'If a nearby creek suddenly dries up or produces a loud rushing roar, a fast-moving debris flow may be approaching—move to higher ground right away.'),
          s('Keep family members together during evacuation', 'Hold the hands of young children and assist elderly relatives when moving across wet, uneven terrain toward designated evacuation shelters.'),
        ],
      },
      after: {
        sections: [
          s('Stay away from the landslide site', 'Maintain a safe distance from the slide area because secondary slides and unstable earth can occur hours or days later. Do not walk onto loose mud, fractured slopes, or undermined roads.'),
          s('Check for trapped or injured neighbors', 'Help look for injured people from a safe vantage point without stepping onto unstable debris piles. Blow a whistle or call rescue teams immediately if you locate someone trapped.'),
          s('Watch for downed wires and broken pipes', 'Look out for fallen power lines, burst water pipes, and leaking gas lines in your neighborhood. Report utility hazards to authorities right away and keep children and pets at a safe distance.'),
          s('Have your home inspected before re-entering', "Inspect your home's foundation and walls before returning inside. Do not enter if walls are cracked, leaning, or shifted off their base."),
          s('Replant damaged slopes to prevent further erosion', 'Once authorities declare the area safe, clear blocked drains and plant grass or shrubs on bare soil to stabilize the ground before the next rain.'),
          s('Watch for sudden flash floods', 'Landslide debris can temporarily block rivers and creeks, forming unstable dams that may burst suddenly and flood downstream communities.'),
          s('Report damaged roads and leaning utility poles', 'Notify your barangay or local engineering office immediately if you spot cracked streets, blocked culverts, or tilting electric posts so warning signs can be installed.'),
          s('Avoid digging into deep piles of debris', 'Leave heavy clearing operations to trained rescue teams with proper equipment, as shifting one large rock or log can trigger another collapse.'),
        ],
      },
    },
  },
  {
    topic: 'flood',
    title: 'Flood Guide',
    images: {
      before: [floodBeforeTop, floodBeforeBottom],
      during: [floodDuringTop, floodDuringBottom],
      after: [floodAfterTop, floodAfterBottom],
    },
    phases: {
      before: {
        sections: [
          s('Know your local flood risk and elevation', 'Check your barangay flood hazard map to see if your street is prone to flash floods or overflowing rivers. Identify the nearest elevated evacuation center and plan safe routes to reach it.'),
          s('Elevate valuables and important documents', 'Store birth certificates, land titles, IDs, electronics, and sentimental items in waterproof containers on upper shelves or second floors. Lift furniture, appliances, and chemicals above potential flood levels.'),
          s('Assemble a waterproof emergency kit', "Prepare a go-bag containing clean drinking water, canned goods, a first-aid kit, flashlights, extra batteries, a whistle, power banks, and dry clothes. Include at least three days' worth of daily medications."),
          s('Keep roof gutters and street drains clear', 'Regularly clean leaves and garbage from your roof gutters and nearby street canals so rainwater does not back up into your property. Prepare sandbags if water tends to enter your ground floor.'),
          s('Learn how to shut off main utilities', 'Show every adult in the household where the main circuit breaker, water valve, and LPG tank shut-off are located so you can turn them off safely before floodwaters rise.'),
          s('Store a clean-water reserve', 'Fill clean containers, drums, and buckets with safe drinking and washing water before the storm arrives, in case water supply lines are shut off or contaminated during flooding.'),
          s('Move vehicles to higher ground', 'Park motorcycles, tricycles, and cars on elevated streets well before flooding begins to prevent engine damage and keep evacuation lanes clear.'),
          s('Keep basic flotation aids accessible', 'Store life vests, tightly sealed empty plastic gallons, or sturdy inner tubes in an accessible spot if your home is located in a deep-flood zone.'),
        ],
      },
      during: {
        sections: [
          s('Monitor weather bulletins and evacuate early', 'Follow PAGASA rainfall advisories, local radio, and barangay announcements. Evacuate early before floodwaters rise and block roads, especially if you live near rivers, creeks, or low-lying areas.'),
          s('Turn off main power and gas before evacuating', 'Switch off your main electrical breaker and close your LPG tank valve before leaving your home or when water begins entering the floor. Never touch electrical switches or appliances while standing in water.'),
          s('Never walk, swim, or drive through floodwaters', 'Even knee-deep rushing water can knock an adult off their feet, and deeper water can sweep away vehicles. Floodwaters also conceal open manholes, sharp debris, and live downed power lines.'),
          s('Move to upper floors or rooftops if trapped', 'If water rises rapidly inside your house, move to the second floor or roof if safe, and bring your emergency kit and whistle. Avoid closed attics where rising water could trap you without an exit.'),
          s('Protect yourself from contaminated floodwater', 'Avoid wading in murky floodwater whenever possible, as it may carry sewage and bacteria such as leptospirosis. Cover any cuts or open wounds with waterproof bandages.'),
          s('Stay clear of electric posts and metal fences', 'Keep away from flooded streetlights, power poles, and metal gates, as electricity from fallen or damaged wires can travel through water.'),
          s('Conserve your phone battery for emergencies', 'Switch mobile phones to low-power mode, reduce screen brightness, and send brief text messages instead of making long voice calls.'),
          s('Wait for authorized rescue boats', 'If stranded on an upper floor or rooftop, wave a bright cloth or shine a flashlight to signal rescuers rather than attempting to swim across strong currents.'),
        ],
      },
      after: {
        sections: [
          s('Return home only when declared safe', 'Wait for local authorities to confirm that floodwaters have receded and roads are passable before returning to your neighborhood. Watch out for weakened bridges, sinkholes, and damaged pavement.'),
          s('Inspect your home for structural and electrical hazards', 'Check walls, floors, and ceilings for cracks or sagging before entering. Keep the main electricity switched off until a licensed electrician inspects wet outlets and appliances.'),
          s('Wear protective gear when cleaning mud', 'Put on rubber boots, thick gloves, and a face mask when shoveling mud and scrubbing floors with soap and disinfectant. Discard mattresses and pillows soaked in contaminated floodwater.'),
          s('Discard flood-contaminated food and medication', 'Throw away any open food, rusted or bulging canned goods, and medicines that came into contact with floodwater. Boil drinking water for at least three minutes or use sealed bottled water until tap water is declared safe.'),
          s('Eliminate stagnant water to prevent dengue', 'Empty rainwater trapped in old tires, buckets, flowerpots, and cans around your yard to stop mosquitoes from breeding. Seek medical care immediately if anyone develops fever or body aches.'),
          s('Air out and dry damp rooms promptly', 'Open doors and windows on dry days and use electric fans (once power is cleared) to dry wet walls and wooden furniture within 48 hours to prevent mold growth.'),
          s('Watch for displaced wildlife and insects', 'Check inside shoes, closets, and dark corners with a flashlight before reaching in, as snakes, centipedes, and rodents often seek shelter inside houses during floods.'),
        ],
      },
    },
  },
  {
    topic: 'earthquake',
    title: 'Earthquake Guide',
    images: {
      before: [earthquakeBeforeTop, earthquakeBeforeBottom],
      during: [earthquakeDuringTop, earthquakeDuringBottom],
      after: [earthquakeAfterTop, earthquakeAfterBottom],
    },
    phases: {
      before: {
        sections: [
          s('Anchor heavy furniture and appliances', 'Secure tall cabinets, bookshelves, refrigerators, and televisions to wall studs using brackets or straps so they will not topple over. Place heavy or breakable items on lower shelves.'),
          s('Identify safe spots in every room', 'Locate sturdy tables or desks where you can take cover, as well as interior walls away from glass windows, mirrors, and hanging fixtures. Identify open outdoor areas clear of buildings and power lines.'),
          s('Practice "Duck, Cover, and Hold" drills', 'Conduct regular earthquake drills at home so everyone reacts automatically when shaking begins, including clear plans for assisting children, elderly relatives, or family members in wheelchairs.'),
          s('Pack a Go-Bag', 'Keep a self-sustaining emergency kit with food, water, medications, a flashlight, a battery-powered radio, extra batteries, sturdy shoes, and important documents.'),
          s("Inspect your home's structural condition", 'Repair deep cracks in concrete walls, ceilings, and foundations, and ensure your home meets local safety standards. Know where your main electrical breaker and LPG shut-off valve are located.'),
          s('Secure ceiling fans and overhead lighting', 'Check that ceiling fans, heavy light fixtures, and framed wall art are firmly fastened, and avoid hanging heavy items directly above beds and sofas.'),
          s('Store household chemicals safely', 'Place bleach, pesticides, paint thinners, and flammable liquids in low, latched cabinets so they do not spill and mix during strong shaking.'),
          s('Designate an out-of-province family contact', 'Choose one relative outside your province as a central check-in contact, since long-distance text messages often go through even when local phone lines are congested.'),
        ],
      },
      during: {
        sections: [
          s('If Indoors', 'Practice DROP, COVER and HOLD ON. Drop onto your hands and knees, cover your head and neck under a sturdy desk or table, and hold on until the shaking stops. Stay away from windows, glass, and exterior walls. Do not use elevators.'),
          s('If in Bed', 'Stay in bed if a quake wakes you up, turn face down, and protect your head and neck with a pillow until the tremors stop.'),
          s('If Outdoors', 'Move to an open area, step away from buildings, streetlights, utility wires, bridges, and steep slopes into an open space. Stay low to the ground until the shaking ends.'),
          s('If Driving', 'Slow down smoothly and stop your vehicle in a clear area away from overpasses, trees, signs, and electric posts. Engage the parking brake and remain inside your car until the tremors stop.'),
          s('If near the coast', 'If you are near the beach and feel strong or prolonged shaking, move inland or to higher ground immediately without waiting for an official tsunami warning.'),
          s('Stay calm inside crowded public buildings', 'Drop down beside an interior wall or sturdy seating away from glass storefronts and escalators, and avoid rushing toward crowded exits while shaking continues.'),
        ],
      },
      after: {
        sections: [
          s('Expect and prepare for aftershocks', 'Secondary tremors can occur minutes, hours, or days after the main earthquake and may bring down already weakened structures. Be ready to Duck, Cover, and Hold again whenever shaking resumes.'),
          s('Evacuate damaged buildings calmly using stairs', 'Always use the stairs—never elevators—when exiting multi-story buildings. Wear sturdy shoes and watch out for broken glass and falling debris as you head to an open area.'),
          s('Check for injuries and utility leaks', 'Administer basic first aid to injured family members without moving seriously hurt individuals unless they are in immediate danger. Smell for gas leaks and shut off main gas or power valves if damage is suspected.'),
          s('Move to higher ground if you live near the coast', 'If you are in a coastal community and just experienced a strong earthquake, evacuate to higher ground right away in case a tsunami follows.'),
          s('Send short text messages instead of calling', 'Keep phone lines free for emergency responders by sending brief text updates rather than making voice calls. Monitor a battery-powered radio for official PHIVOLCS and LGU updates.'),
          s('Wear thick-soled shoes and work gloves', 'Put on closed-toe shoes and gloves immediately after the shaking stops to protect your feet and hands from shattered glass, nails, and sharp rubble.'),
          s('Check on elderly or disabled neighbors', 'Once your household is safe, check on neighbors who live alone, older adults, or families with infants next door who may need help evacuating.'),
          s('Avoid damaged buildings and disaster zones', 'Keep streets clear for ambulances, fire trucks, and rescue teams by staying away from collapsed structures and crowded disaster sites.'),
        ],
      },
    },
  },
  {
    topic: 'fire',
    title: 'Fire Guide',
    images: {
      before: [fireBeforeTop, fireBeforeBottom],
      during: [fireDuringTop, fireDuringBottom],
      after: [fireAfterTop, fireAfterBottom],
    },
    phases: {
      before: {
        sections: [
          s('Install smoke alarms and test them monthly', 'Place smoke detectors near bedrooms and the kitchen. Test the alarms once a month and replace batteries at least once a year.'),
          s('Plan and practice two escape routes', 'Map out two ways out of every room, usually a door and an accessible window, and designate one safe family meeting spot outside in front of your house. Practice crawling low in the dark.'),
          s('Keep a fire extinguisher accessible', 'Store a fire extinguisher in an easy-to-reach location like the kitchen or hallway, and teach adults how to use it using PASS (Pull the pin, Aim low, Squeeze the handle, Sweep side to side).'),
          s('Practice electrical and kitchen safety', 'Avoid plugging too many appliances into a single outlet, and replace frayed or damaged wires immediately. Never leave cooking food unattended, and keep dish towels and curtains away from stoves.'),
          s('Store matches, lighters, and fuel safely', "Keep matches, lighters, candles, LPG tanks, and cleaning solvents out of children's reach and away from heat sources. Ensure window security bars have an inside quick-release latch for emergencies."),
          s('Keep a spare key beside locked exit doors', 'If your exterior doors require a key to unlock from the inside, hang a dedicated key right next to the door (out of reach from windows) so you are never locked inside during a fire.'),
          s('Clean grease buildup from stoves and range hoods', 'Regularly wipe away cooking oil and grease from stovetops, range hoods, and oven trays, as grease fires ignite easily and spread rapidly.'),
          s('Teach children never to hide during a fire', 'Instruct children never to hide under beds or inside closets when there is smoke or fire, and practice exiting the house immediately upon hearing the smoke alarm.'),
        ],
      },
      during: {
        sections: [
          s('Get out immediately and never go back inside', 'Leave the building as soon as a fire starts or the alarm sounds—do not stop to gather valuables, phones, or belongings. Once outside, never re-enter a burning building for any reason.'),
          s('Crawl low underneath the smoke', 'Hot smoke and toxic gases rise toward the ceiling, while cleaner, cooler air stays near the floor. Drop to your hands and knees and crawl below the smoke toward the nearest exit.'),
          s('Check closed doors before opening them', 'Feel the door and doorknob with the back of your hand before opening. If the door feels hot or smoke is seeping underneath, keep it closed and use your second escape route.'),
          s('Stop, Drop, and Roll if clothes catch fire', 'Do not run, as movement fans the flames. Stop immediately, drop to the ground, cover your face with your hands, and roll back and forth until the flames are extinguished.'),
          s('Signal for help from a window if trapped', 'Close all doors between you and the fire, seal door cracks with wet towels, and open a window slightly for fresh air. Wave a bright cloth or flashlight at the window and call 911 or the fire station.'),
          s('Use a fire extinguisher only on small, contained fires', 'Only attempt to use an extinguisher if the fire is small (such as a wastebasket), your back is to a clear exit, and the room is not filling with smoke—otherwise, evacuate immediately.'),
          s('Never use elevators during a building fire', 'Always take the stairs when evacuating a multi-story building, as power failure can trap you inside a smoke-filled elevator shaft.'),
          s('Cover your nose and mouth with a damp cloth', 'If you must pass through light smoke to reach an exit, stay low to the ground and breathe through a wet handkerchief or shirt.'),
        ],
      },
      after: {
        sections: [
          s('Wait for firefighters to declare it safe to enter', 'Do not return inside your home until the Bureau of Fire Protection (BFP) confirms that the fire is completely extinguished and the structure is safe. Hidden embers can reignite unexpectedly.'),
          s('Seek medical care for burns and smoke inhalation', 'Have medics examine anyone who inhaled heavy smoke or suffered burns, even if injuries seem minor at first. Cool minor burns with clean running water and avoid applying butter, oil, or ointments.'),
          s('Watch for weakened roofs and exposed wires', 'Beware of fire-damaged ceilings, weak floors, broken glass, and hanging electrical wires inside damaged rooms. Have professionals inspect gas lines and electrical panels before restoring power.'),
          s('Retrieve surviving IDs and document damage', 'Once cleared by fire officials, carefully recover surviving IDs and important documents, and take photos of property damage for barangay assistance or insurance claims. Contact your barangay and local social welfare office for relief support.'),
          s('Discard food and medicine exposed to smoke or heat', 'Throw away any food, beverages, and medications exposed to extreme heat, thick smoke, soot, or firefighting chemicals, as they are unsafe to consume.'),
          s('Do not turn utilities back on yourself', 'Leave damaged electrical breakers, gas meters, and water valves turned off until utility technicians inspect the lines and certify them safe to restore.'),
          s('Cover broken windows and doors to secure your home', 'Once cleared by fire officials, board up broken windows and damaged doors to protect remaining belongings from rain and unauthorized entry.'),
        ],
      },
    },
  },
];

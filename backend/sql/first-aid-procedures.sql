-- First aid procedures for the Information Center (Wounded and bleeding, Thermal burns,
-- Bone fracture & sprains, Hands-only CPR, Choking).
-- Generated from backend/src/main/resources/seed/first-aid-procedures.json; edit that file and regenerate
-- instead of editing this one, so the seed data and the database stay the same.
--
-- Updates each procedure's title and order (adding any that are missing) and replaces its
-- Step-by-Step Care, DO's and DON'Ts items. Run it in the Supabase SQL editor.
-- Keep each section about as long as Wounded and bleeding's so the text fits the panel.

BEGIN;

INSERT INTO public.first_aid_procedures
  (slug, title, display_order, is_active)
VALUES
  ('wounded-bleeding', 'Wounded and bleeding', 1, true),
  ('thermal-burns', 'Thermal burns', 2, true),
  ('bone-fracture-sprains', 'Bone fracture & sprains', 3, true),
  ('hands-only-cpr', 'Hands-only CPR', 4, true),
  ('choking', 'Choking', 5, true)
ON CONFLICT (slug) DO UPDATE
  SET title = EXCLUDED.title, display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

DELETE FROM public.first_aid_step_items
WHERE procedure_id IN (SELECT id FROM public.first_aid_procedures WHERE slug IN ('wounded-bleeding', 'thermal-burns', 'bone-fracture-sprains', 'hands-only-cpr', 'choking'));

DELETE FROM public.first_aid_do_items
WHERE procedure_id IN (SELECT id FROM public.first_aid_procedures WHERE slug IN ('wounded-bleeding', 'thermal-burns', 'bone-fracture-sprains', 'hands-only-cpr', 'choking'));

DELETE FROM public.first_aid_dont_items
WHERE procedure_id IN (SELECT id FROM public.first_aid_procedures WHERE slug IN ('wounded-bleeding', 'thermal-burns', 'bone-fracture-sprains', 'hands-only-cpr', 'choking'));

INSERT INTO public.first_aid_step_items (procedure_id, position, label, detail)
SELECT p.id, v.position, v.label, v.detail
FROM (VALUES
  ('wounded-bleeding', 0, 'Stop the bleeding', 'Apply firm, direct pressure with a clean cloth or gauze; stack another layer on top if blood soaks through without removing the first. Raise an injured arm or leg above heart level if possible, and wash hands before and after care.'),
  ('wounded-bleeding', 1, 'Clean the wound', 'Once bleeding stops, gently wash with mild soap and warm water, then rinse thoroughly so soap doesn''t irritate the cut.'),
  ('wounded-bleeding', 2, 'Protect & dress', 'Apply antibiotic cream and cover with a sterile bandage. Change the bandage if it gets wet, dirty, or soaked through (or roughly 2–3 times per week / daily for routine care), softening stuck gauze with warm water or saline instead of yanking it off.'),
  ('thermal-burns', 0, 'Cool the burn', 'Hold the burned area under cool (not cold) running water for at least 20 minutes, or apply a clean, cool, wet cloth. Gently remove rings, watches, or tight clothing near the area before it swells.'),
  ('thermal-burns', 1, 'Cover it loosely', 'After cooling, cover the burn with a sterile non-stick dressing or clean plastic wrap laid loosely on top, so it stays clean without pressing on the injured skin.'),
  ('thermal-burns', 2, 'Know when to get help', 'Go to a health facility right away if the burn is larger than the person''s palm, looks white, leathery, or charred, or is on the face, hands, feet, groin, or a major joint.'),
  ('bone-fracture-sprains', 0, 'Keep it still', 'Support the injured part in the position you found it. Immobilize it with a splint made from a board, magazine, or rolled newspaper, padded and tied above and below the injury.'),
  ('bone-fracture-sprains', 1, 'Reduce swelling', 'Apply an ice pack or cold compress wrapped in a cloth for up to 20 minutes at a time, and raise the injured limb above heart level if this does not cause pain.'),
  ('bone-fracture-sprains', 2, 'Get medical care', 'Bring the person to a health facility if the limb looks bent or deformed, a bone breaks the skin, or they feel numbness or cannot put weight on it.'),
  ('hands-only-cpr', 0, 'Check and call', 'Make sure the area is safe, then tap the person and shout. If they do not respond and are not breathing normally, call 911 (or have someone call) and send for an AED.'),
  ('hands-only-cpr', 1, 'Push hard and fast', 'Place the heel of one hand on the center of the chest and the other hand on top. Push straight down at least 5 cm (2 inches), 100–120 times a minute, letting the chest rise fully after each push.'),
  ('hands-only-cpr', 2, 'Keep going', 'Do not stop until an AED is ready, trained help takes over, or the person starts breathing normally. Switch with another rescuer every 2 minutes if you can.'),
  ('choking', 0, 'Confirm choking', 'Ask “Are you choking?” If the person can cough hard or speak, let them keep coughing. Act if they cannot speak, breathe, or cough, or are clutching their throat.'),
  ('choking', 1, 'Back blows and abdominal thrusts', 'Lean the person forward and give up to 5 firm blows between the shoulder blades. Then stand behind them, place a fist just above the navel, and give up to 5 quick inward and upward thrusts. Repeat until the object comes out.'),
  ('choking', 2, 'If they collapse', 'Lower the person to the ground, call 911, and start CPR. Look in the mouth and remove the object only if you can see it.')
) AS v (slug, position, label, detail)
JOIN public.first_aid_procedures p ON p.slug = v.slug;

INSERT INTO public.first_aid_do_items (procedure_id, position, label, detail)
SELECT p.id, v.position, v.label, v.detail
FROM (VALUES
  ('wounded-bleeding', 0, 'Wash up first', 'Wash your hands (or put on gloves) before and after treating the wound.'),
  ('wounded-bleeding', 1, 'Layer extra gauze', 'Stack another clean cloth or gauze on top if blood soaks through the first layer.'),
  ('wounded-bleeding', 2, 'Soften stuck bandages', 'Use warm water or sterile saline to loosen gauze before removing it.'),
  ('wounded-bleeding', 3, 'Keep it clean and dry', 'Change the dressing whenever it gets wet, dirty, or soaked through.'),
  ('thermal-burns', 0, 'Move away from the heat', 'Get the person away from the source of the burn once it is safe to do so.'),
  ('thermal-burns', 1, 'Keep the person warm', 'Cover unburned areas with a blanket to prevent chills while cooling the burn.'),
  ('thermal-burns', 2, 'Ease the pain', 'Give paracetamol or ibuprofen as directed on the label if needed.'),
  ('thermal-burns', 3, 'Watch for infection', 'See a doctor if redness, swelling, pus, or fever develops.'),
  ('bone-fracture-sprains', 0, 'Check circulation', 'Make sure fingers or toes below the injury stay warm, pink, and able to move.'),
  ('bone-fracture-sprains', 1, 'Cover open wounds', 'Place a clean dressing over any wound near the injury before splinting.'),
  ('bone-fracture-sprains', 2, 'Use a sling for arms', 'Support an injured arm against the chest with a triangular bandage or cloth.'),
  ('bone-fracture-sprains', 3, 'Rest the joint', 'For a sprain, rest it and use an elastic bandage for the first 48 hours.'),
  ('hands-only-cpr', 0, 'Use a firm surface', 'Lay the person on their back on the floor or another hard surface.'),
  ('hands-only-cpr', 1, 'Lock your elbows', 'Keep your arms straight and your shoulders directly above your hands.'),
  ('hands-only-cpr', 2, 'Keep a steady beat', 'Push to the beat of a song at about 100–120 beats per minute.'),
  ('hands-only-cpr', 3, 'Use an AED right away', 'Turn it on and follow its voice prompts as soon as it arrives.'),
  ('choking', 0, 'Call for help', 'Have someone call 911 while you give first aid.'),
  ('choking', 1, 'Adjust for pregnancy', 'For pregnant or large people, give chest thrusts on the breastbone instead.'),
  ('choking', 2, 'Help yourself if alone', 'Thrust your upper abdomen against the back of a chair or a counter edge.'),
  ('choking', 3, 'Get checked afterward', 'See a doctor after abdominal thrusts, as they can cause internal injury.')
) AS v (slug, position, label, detail)
JOIN public.first_aid_procedures p ON p.slug = v.slug;

INSERT INTO public.first_aid_dont_items (procedure_id, position, label, detail)
SELECT p.id, v.position, v.label, v.detail
FROM (VALUES
  ('wounded-bleeding', 0, 'Avoid tissue damage', 'Do not use hydrogen peroxide, rubbing alcohol, or iodine on open wounds, as they can harm healthy tissue.'),
  ('wounded-bleeding', 1, 'Skip blood-thinning painkillers', 'Avoid aspirin or ibuprofen if bleeding is active, as they can interfere with clotting.'),
  ('wounded-bleeding', 2, 'Limit tourniquets', 'Do not use a tourniquet unless bleeding is severe and won''t stop with direct pressure.'),
  ('thermal-burns', 0, 'Skip home remedies', 'Do not put ice, butter, toothpaste, oil, or egg white on a burn, as they trap heat or damage the skin and raise the risk of infection.'),
  ('thermal-burns', 1, 'Leave blisters alone', 'Do not pop blisters, as they protect the skin underneath from infection.'),
  ('thermal-burns', 2, 'Don''t pull stuck clothing', 'Do not remove clothing that is stuck to the burn; cut around it instead.'),
  ('bone-fracture-sprains', 0, 'Don''t straighten it', 'Do not try to realign a bent limb or push a bone back under the skin.'),
  ('bone-fracture-sprains', 1, 'Don''t move the person needlessly', 'If a neck, back, or hip injury is suspected, keep them still and call for help.'),
  ('bone-fracture-sprains', 2, 'Avoid heat early on', 'Do not apply heat, massage, or liniment in the first 48 hours, as they can increase swelling.'),
  ('hands-only-cpr', 0, 'Don''t pause for long', 'Do not stop compressions for more than 10 seconds, even to check for a pulse.'),
  ('hands-only-cpr', 1, 'Don''t lean on the chest', 'Do not rest your weight on the chest between pushes; let it rise fully.'),
  ('hands-only-cpr', 2, 'Don''t hold back', 'Do not wait out of fear of hurting the person; doing CPR is far better than doing nothing.'),
  ('choking', 0, 'Don''t interrupt strong coughing', 'Do not give blows or thrusts while the person can still cough forcefully.'),
  ('choking', 1, 'No blind finger sweeps', 'Do not put your fingers in the mouth to search for an object you cannot see.'),
  ('choking', 2, 'Not for infants', 'Do not give abdominal thrusts to babies under 1 year; use back blows and chest thrusts instead.')
) AS v (slug, position, label, detail)
JOIN public.first_aid_procedures p ON p.slug = v.slug;

COMMIT;

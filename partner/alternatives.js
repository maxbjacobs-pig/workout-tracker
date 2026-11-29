/* Swap options for when an exercise can't be done (machine taken, it hurts, no equipment).
   Every option works the same main muscles and is chosen to go easy on golfer's elbow:
   no curls or wrist curls, no underhand pulling, no heavy gripping, and machines with pads
   or straps where possible. Matched by exercise name, first match wins.
   The last entries match by muscle words so exercises from a new plan still get options. */
window.ALTS = [
  { m: /single leg hip thrust/, muscle: 'Glutes', alts: [
    { name: 'Single-Leg Glute Bridge (floor)', why: 'Same one-leg glute work from the floor. No hands needed.' },
    { name: 'Hip Thrust Machine', why: 'Both legs, loaded by a pad over the hips. Nothing to grip.' },
    { name: 'Glute Kickback Machine', why: 'One leg at a time for the glutes. Pads take the load, not your hands.' }] },
  { m: /hip thrust/, muscle: 'Glutes', alts: [
    { name: 'Hip Thrust Machine', why: 'Same movement with a padded belt or pad. Hands just rest.' },
    { name: 'Smith Machine Hip Thrust', why: 'The bar runs on rails so you don’t need to steady it with your hands.' },
    { name: 'Glute Bridge (bodyweight)', why: 'Same glute squeeze from the floor if every machine is busy.' }] },
  { m: /bridge march/, muscle: 'Glutes and core', alts: [
    { name: 'Single-Leg Glute Bridge (floor)', why: 'Same one-sided glute work with a steadier base.' },
    { name: 'Dead Bug', why: 'Keeps the core-control part. Lying down, nothing to grip.' }] },
  { m: /glute bridge.*hold|isometric/, muscle: 'Glutes', alts: [
    { name: 'Single-Leg Glute Bridge Hold', why: 'Harder version of the same hold, one leg at a time.' },
    { name: 'Hip Thrust Machine Hold', why: 'Hold the top of a light hip thrust. Pad takes the load.' }] },
  { m: /romanian deadlift|rdl/, muscle: 'Hamstrings and glutes', alts: [
    { name: '45° Back Extension', why: 'Same hip hinge for glutes and hamstrings. Arms crossed on your chest, so no grip at all.' },
    { name: 'Cable Pull-Through', why: 'Same hinge with a rope held loosely in your fingertips.' },
    { name: 'Lying Leg Curl', why: 'Hamstrings on a machine if hinging doesn’t feel right today.' }] },
  { m: /bulgarian|split squat/, muscle: 'Glutes and quads', alts: [
    { name: 'Single-Leg Leg Press', why: 'One leg at a time on a machine. Hands rest on the handles.' },
    { name: 'Smith Machine Split Squat', why: 'Bar sits on your back on rails, so there’s nothing to grip.' },
    { name: 'Reverse Lunge (bodyweight)', why: 'Same one-leg work with no load in your hands.' }] },
  { m: /pull through/, muscle: 'Glutes and hamstrings', alts: [
    { name: '45° Back Extension', why: 'Same hinge pattern, arms crossed on your chest.' },
    { name: 'Hip Thrust Machine', why: 'Glutes with a pad over the hips, no grip.' },
    { name: 'Light Banded Good Morning', why: 'Same hinge with a band across your back.' }] },
  { m: /leg curl/, muscle: 'Hamstrings', alts: [
    { name: 'Lying Leg Curl', why: 'Same muscle on the other curl machine.' },
    { name: 'Stability Ball Hamstring Curl', why: 'Bodyweight hamstring curl lying on your back. No grip.' },
    { name: '45° Back Extension', why: 'Hamstrings and glutes together, arms crossed on your chest.' }] },
  { m: /chest press/, muscle: 'Chest', alts: [
    { name: 'Pec Deck (arm-pad version)', why: 'Chest work pushing with your forearms on pads, so your hands stay relaxed.' },
    { name: 'Light Dumbbell Floor Press, neutral grip', why: 'Palms facing each other and a short range. Keep it light.' },
    { name: 'Smith Machine Bench Press, light', why: 'Fixed bar path, so less wrist steadying than free weights.' }] },
  { m: /squat to row|squat row/, muscle: 'Legs and upper back', alts: [
    { name: 'Bodyweight Squat + Chest-Supported Row', why: 'Do the two halves separately: squats, then the padded row machine.' },
    { name: 'Leg Press + Reverse Pec Deck', why: 'Legs on a machine, then upper back with light handles.' }] },
  { m: /row/, muscle: 'Upper back', alts: [
    { name: 'Chest-Supported Machine Row, neutral grip', why: 'Chest pad takes your body weight, so you can keep the grip light.' },
    { name: 'Reverse Pec Deck', why: 'Upper back with light, neutral handles.' },
    { name: 'Single-Arm Cable Row, neutral handle, light', why: 'One arm at a time so you can watch the elbow closely.' }] },
  { m: /shoulder press/, muscle: 'Shoulders', alts: [
    { name: 'Machine Lateral Raise (arm pads)', why: 'Shoulders lifted through pads on your upper arms. Nothing to grip.' },
    { name: 'Seated Dumbbell Press, neutral grip, light', why: 'Palms facing in and a light weight keeps strain off the inner elbow.' },
    { name: 'Light Cable Lateral Raise', why: 'Very light, slow lateral raises for the shoulders.' }] },
  { m: /pulldown|pull up|chin up/, muscle: 'Lats (back)', alts: [
    { name: 'Assisted Pull-Up Machine, neutral grip', why: 'Same muscles. Use the parallel handles and plenty of assistance.' },
    { name: 'Chest-Supported Machine Row, neutral grip', why: 'Back work with a pad taking your weight.' },
    { name: 'Single-Arm Kneeling Cable Pulldown, neutral', why: 'One arm at a time, light, so you can stop if the elbow talks.' }] },
  { m: /face pull/, muscle: 'Rear shoulders and upper back', alts: [
    { name: 'Reverse Pec Deck', why: 'Same rear-shoulder work, light neutral handles.' },
    { name: 'Band Pull-Apart', why: 'A light band, so the grip stays easy.' },
    { name: 'Prone Y-Raise (bodyweight)', why: 'Lie face down and lift your arms in a Y. No weight at all.' }] },
  { m: /goblet|squat/, muscle: 'Quads and glutes', alts: [
    { name: 'Leg Press', why: 'Same muscles on a machine. Hands just rest on the handles.' },
    { name: 'Smith Machine Squat', why: 'Bar on your back on rails. No holding a dumbbell at your chest.' },
    { name: 'Bodyweight Box Squat', why: 'Squat to a bench with no weight.' }] },
  { m: /lunge/, muscle: 'Glutes and quads', alts: [
    { name: 'Reverse Lunge (bodyweight)', why: 'Same muscles, easier on the knees, nothing in your hands.' },
    { name: 'Smith Machine Split Squat', why: 'Bar on rails across your back, no grip.' },
    { name: 'Single-Leg Leg Press', why: 'One leg at a time on a machine.' }] },
  { m: /kickback/, muscle: 'Glutes', alts: [
    { name: 'Glute Kickback Machine', why: 'Same movement with a foot or knee pad. Lean on the chest pad.' },
    { name: 'Donkey Kick (bodyweight, on forearms)', why: 'Kneel on your forearms rather than your hands to keep weight off the wrists.' },
    { name: 'Hip Thrust Machine', why: 'Glutes with no grip.' }] },
  { m: /abduct|lateral walk|band walk|banded walk/, muscle: 'Side glutes (glute medius)', alts: [
    { name: 'Hip Abduction Machine', why: 'Same side-glute work seated on a machine.' },
    { name: 'Clamshell with band', why: 'Lie on your side with a band above your knees. Head rests on your arm, not your hand.' },
    { name: 'Side-Lying Leg Raise', why: 'Bodyweight side-glute work lying down.' }] },
  { m: /step up/, muscle: 'Glutes and quads', alts: [
    { name: 'Reverse Lunge (bodyweight)', why: 'One leg at a time, nothing in your hands.' },
    { name: 'Single-Leg Leg Press', why: 'Same one-leg push on a machine.' },
    { name: 'Smith Machine Split Squat', why: 'Bar on rails across your back.' }] },
  { m: /trap bar|sumo|deadlift/, muscle: 'Glutes, hamstrings and back', alts: [
    { name: '45° Back Extension', why: 'Same hinge with no grip at all. Hold a plate to your chest later on if it gets easy.' },
    { name: 'Hip Thrust Machine', why: 'Heavy glute work with no grip.' },
    { name: 'Leg Press, feet high', why: 'Feet high on the plate shifts work to glutes and hamstrings.' }] },
  { m: /good morning/, muscle: 'Hamstrings and glutes', alts: [
    { name: '45° Back Extension', why: 'Same hinge, arms crossed on your chest.' },
    { name: 'Cable Pull-Through', why: 'Same hinge, rope held loosely.' }] },
  { m: /calf raise/, muscle: 'Calves', alts: [
    { name: 'Seated Calf Raise', why: 'Pad on your knees, no grip.' },
    { name: 'Leg Press Calf Raise', why: 'Push through your toes on the leg press.' }] },
  { m: /kettlebell|swing/, muscle: 'Glutes and hamstrings (power)', alts: [
    { name: 'Cable Pull-Through', why: 'Same hip snap with a loosely held rope.' },
    { name: 'Glute Bridge (bodyweight)', why: 'Lift fast, lower slow, for the same glute drive.' },
    { name: '45° Back Extension', why: 'Hinge with no grip at all.' }] },
  { m: /dead bug/, muscle: 'Core', alts: [
    { name: 'Heel Taps', why: 'Easier version: lie on your back and tap one heel down at a time.' },
    { name: 'Reverse Crunch', why: 'Lower-belly core work lying down.' }] },
  { m: /reverse crunch|crunch|sit up/, muscle: 'Core', alts: [
    { name: 'Dead Bug', why: 'Core control lying down, nothing to grip.' },
    { name: 'Heel Taps', why: 'Gentle lower-belly work on your back.' }] },
  { m: /bird dog|plank/, muscle: 'Core and back', alts: [
    { name: 'Dead Bug', why: 'Same opposite arm and leg pattern, lying on your back so no weight goes through your hands.' },
    { name: 'Glute Bridge Hold', why: 'Back and glute endurance lying down.' }] },
  { m: /hip flexor/, muscle: 'Hip flexor stretch', alts: [
    { name: 'Standing Hip Flexor Stretch', why: 'Same stretch standing, for when kneeling isn’t comfortable.' },
    { name: 'Lying Hip Flexor Stretch (edge of bench)', why: 'Lie on a bench and let one leg hang off the end.' }] },
  // By muscle, for exercises from future plans.
  { m: /glute|hip/, muscle: 'Glutes', alts: [
    { name: 'Hip Thrust Machine', why: 'Glutes with no grip.' },
    { name: 'Glute Bridge (bodyweight)', why: 'Glutes from the floor, no equipment.' }] },
  { m: /hamstring/, muscle: 'Hamstrings', alts: [
    { name: 'Lying Leg Curl', why: 'Hamstrings on a machine.' },
    { name: '45° Back Extension', why: 'Hamstrings and glutes, arms crossed on your chest.' }] },
  { m: /quad|leg|squat/, muscle: 'Legs', alts: [
    { name: 'Leg Press', why: 'Legs on a machine, hands just resting.' },
    { name: 'Bodyweight Box Squat', why: 'No equipment.' }] },
  { m: /chest|press|fly/, muscle: 'Chest or shoulders', alts: [
    { name: 'Pec Deck (arm-pad version)', why: 'Pushing through pads, hands relaxed.' },
    { name: 'Machine Lateral Raise (arm pads)', why: 'Shoulders through pads.' }] },
  { m: /back|lat|pull/, muscle: 'Back', alts: [
    { name: 'Chest-Supported Machine Row, neutral grip', why: 'Back work with a chest pad and a light grip.' },
    { name: 'Reverse Pec Deck', why: 'Upper back, light handles.' }] },
  { m: /core|ab|oblique/, muscle: 'Core', alts: [
    { name: 'Dead Bug', why: 'Core control lying down.' },
    { name: 'Heel Taps', why: 'Gentle core work on your back.' }] }
];

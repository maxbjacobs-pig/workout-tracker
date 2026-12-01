/* Home / bodyweight versions of each training day, for when the gym isn't an option.
   No gym equipment: just the floor, a wall, a sofa or sturdy chair, and a stair.
   Everything stays golfer's-elbow safe: no gripping, no towel or door rows, no curls,
   and push-ups only on a raised surface with the option to make them easier.

   Each plan day gets its own home workout. The app picks one per day: first the entry made
   for that exact theme (`forTheme`), otherwise the one whose `tags` best match the theme,
   preferring one not already used that week, so two similar days still get different workouts.
   Jamie can edit any of them in the app (Plan > a day > Edit home version). */
window.HOME_LIBRARY = [
  { id: 'glutes-heavy', forTheme: 'Glutes & Hamstrings (Heavy)', tags: ['glute', 'ham', 'hinge', 'posterior', 'heavy'],
    theme: 'Glutes & hamstrings at home', total: '35–40 min',
    tip: '<strong>No weights, so slow it down:</strong> 3 seconds on the way down, a 2-second squeeze at the top, and one leg at a time. That makes bodyweight hard enough to count.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, lift your knees', sets: '3 min' },
      { name: 'Glute bridge', note: 'Activation before the harder work', sets: '15 reps' },
      { name: 'Leg swings', note: 'Hand on a wall for balance', sets: '10 each side' },
      { name: 'Cat-cow', note: 'Spinal warm-up', sets: '8 reps' }],
    main: [
      { name: 'Single-Leg Hip Thrust (shoulders on sofa)', note: 'Your hip thrust for today. Pause 2 seconds at the top', sets: '4 × 10 each' },
      { name: 'Single-Leg RDL (bodyweight)', note: 'Hands on hips, 3 seconds down. Fingertips on a wall if you wobble', sets: '3 × 10 each' },
      { name: 'Bulgarian Split Squat (back foot on sofa)', note: 'Hands on hips, so no grip at all', sets: '3 × 10 each' },
      { name: 'Hamstring Walkout', note: 'From a bridge, walk the heels out and back', sets: '3 × 8' },
      { name: 'Frog Pump', note: 'Soles together, short fast squeezes', sets: '3 × 20' }],
    finisher: [
      { name: 'Kneeling hip flexor stretch', note: 'Anterior pelvic tilt focus', sets: '30s each side' },
      { name: 'Seated glute stretch', note: '', sets: '30s each side' }] },

  { id: 'upper', forTheme: 'Upper Body (Elbow-Safe)', tags: ['upper', 'chest', 'back', 'shoulder', 'arm', 'push', 'pull', 'posture'],
    theme: 'Upper body at home (elbow-safe)', total: '30–35 min',
    tip: '<strong>Nothing here needs a grip.</strong> Skip towel rows and door-frame pulls, which load the inner elbow. If the push-ups bother the elbow, go higher (a wall) or leave them out.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, lift your knees', sets: '3 min' },
      { name: 'Arm circles', note: '', sets: '1 min' },
      { name: 'Thoracic rotations', note: '', sets: '8 each side' },
      { name: 'Wall slides', note: 'Back and forearms against the wall', sets: '10 reps' }],
    main: [
      { name: 'Incline Push-Up (hands on bench or table)', note: 'Hands turned slightly out, wrists under shoulders. Stop if the inner elbow aches', sets: '3 × 10' },
      { name: 'Prone Y-T Raise', note: 'Face down, thumbs up. Hands stay open, no grip', sets: '3 × 10' },
      { name: 'Reverse Snow Angel', note: 'Face down, hands hover just off the floor', sets: '3 × 10' },
      { name: 'Superman Hold', note: 'Squeeze glutes, keep the neck long', sets: '3 × 20s' },
      { name: 'Forearm Plank', note: 'On forearms with hands relaxed, not on straight arms', sets: '3 × 30s' }],
    finisher: [
      { name: 'Eccentric wrist flexion (full water bottle)', note: 'Your golfer’s elbow rehab, with a bottle instead of a dumbbell. Confirm load with a physio', sets: '2 × 15, slow lowering' },
      { name: 'Forearm flexor/extensor stretch', note: '', sets: '20s each' }] },

  { id: 'quads', forTheme: 'Glutes & Quads (Volume)', tags: ['quad', 'glute', 'leg', 'squat', 'lower', 'volume'],
    theme: 'Glutes & quads at home', total: '35 min',
    tip: '<strong>Volume day at home:</strong> the reps stay high like the gym version. Take each set close to the point where your form would start to slip.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, lift your knees', sets: '3 min' },
      { name: 'Bodyweight squats', note: 'Easy, to warm up', sets: '15 reps' },
      { name: 'Ankle rocks', note: '', sets: '10 each side' }],
    main: [
      { name: 'Tempo Bodyweight Squat (3 s down)', note: 'Slow on the way down, normal speed up', sets: '3 × 15' },
      { name: 'Reverse Lunge (bodyweight)', note: 'Step back, not forward: easier on the knees', sets: '3 × 12 each' },
      { name: 'Step-Up onto a stair or sturdy chair', note: 'Drive through the front heel. Hand on a wall only for balance', sets: '3 × 12 each' },
      { name: 'Side-Lying Leg Raise', note: 'Glute medius: hip stability and shape', sets: '3 × 15 each' },
      { name: 'Wall Sit', note: 'Thighs as close to level as you can hold', sets: '3 × 30s' }],
    finisher: [
      { name: 'Quad stretch', note: '', sets: '30s each side' },
      { name: '90/90 hip stretch', note: '', sets: '30s each side' }] },

  { id: 'core', forTheme: 'Core, Posture & Pelvic Alignment', tags: ['core', 'posture', 'pelvic', 'pelvis', 'ab', 'mobility', 'stability', 'pilates'],
    theme: 'Core & pelvic alignment at home', total: '40 min',
    tip: '<strong>The gym version needs almost nothing, so this one mixes it up.</strong> The treadmill becomes a brisk walk outside.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, lift your knees', sets: '5 min' },
      { name: 'Cat-cow', note: '', sets: '8 reps' }],
    main: [
      { name: 'Heel Taps', note: 'Lower back stays gently pressed to the floor', sets: '3 × 10 each side' },
      { name: 'Bird Dog', note: 'Slow, with a 2-second pause at full reach', sets: '3 × 10 each side' },
      { name: 'Side Plank (knees down, on forearm)', note: 'Straight line from knees to head', sets: '3 × 20s each side' },
      { name: 'Glute Bridge March', note: 'Hips stay level as each foot lifts', sets: '3 × 10 each side' },
      { name: 'Kneeling Hip Flexor Stretch', note: 'Directly targets anterior pelvic tilt tightness', sets: '3 × 30s each side' }],
    finisher: [
      { name: 'Brisk walk outside', note: 'Low-impact fat-loss cardio', sets: '15 min' },
      { name: 'Child’s pose', note: '', sets: '1 min' }] },

  { id: 'glutes-moderate', forTheme: 'Glutes & Hamstrings (Moderate)', tags: ['glute', 'ham', 'hinge', 'posterior', 'moderate'],
    theme: 'Glutes & hamstrings at home (two legs)', total: '35 min',
    tip: '<strong>Different from Monday’s home version:</strong> two-legged thrusts, a hinge and side-on glute work, so the week still hits the glutes from several angles.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, lift your knees', sets: '3 min' },
      { name: 'Leg swings', note: 'Hand on a wall for balance', sets: '10 each side' },
      { name: 'Hip circles', note: '', sets: '8 each direction' }],
    main: [
      { name: 'Hip Thrust (shoulders on sofa)', note: 'Both feet down. 2-second squeeze at the top', sets: '3 × 15–20' },
      { name: 'Bodyweight Good Morning', note: 'Hands lightly behind your head. Controlled range, no lower-back arch', sets: '3 × 15' },
      { name: 'Curtsy Lunge', note: 'Hands on hips', sets: '3 × 10 each' },
      { name: 'Fire Hydrant', note: 'On forearms and knees, to keep weight off the wrists', sets: '3 × 15 each' },
      { name: 'Single-Leg Calf Raise (on a step)', note: 'Optional. Fingertips on the wall for balance', sets: '3 × 15 each' }],
    finisher: [
      { name: 'Hamstring stretch', note: '', sets: '30s each side' },
      { name: 'Lower back release', note: '', sets: '1 min' }] },

  { id: 'full', forTheme: 'Full Body Conditioning', tags: ['full', 'conditioning', 'circuit', 'cardio', 'hiit', 'total', 'fat'],
    theme: 'Full-body circuit at home', total: '30–35 min',
    tip: '<strong>Circuit style:</strong> go from one exercise to the next with little rest, then rest 1 to 2 minutes and repeat. Swap the skaters for slow side steps if jumping doesn’t suit.',
    warmup: [
      { name: 'March on the spot + dynamic stretches', note: '', sets: '5 min' }],
    main: [
      { name: 'Squat to Calf Raise', note: 'Squat down, stand tall, finish up on your toes', sets: '3 × 15' },
      { name: 'Reverse Lunge with Knee Drive', note: 'Step back, then drive that knee up as you stand', sets: '3 × 10 each' },
      { name: 'Incline Mountain Climber (hands on bench)', note: 'Hands on a raised surface takes load off the wrists', sets: '3 × 30s' },
      { name: 'Skater Step', note: 'Small hop or a big side step, landing softly', sets: '3 × 10 each' },
      { name: 'Dead Bug', note: 'Lower back stays down', sets: '3 × 10 each side' }],
    finisher: [
      { name: 'Brisk walk or march intervals', note: '30 seconds fast, 1 minute easy', sets: '10 min' },
      { name: 'Full body stretch', note: '', sets: '5 min' }] }
];

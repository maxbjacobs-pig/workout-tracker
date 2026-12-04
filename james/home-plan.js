/* Home / bodyweight versions of each training day, for when the gym isn't an option.
   No gym equipment: just the floor, a wall, a sturdy chair or bench, a low step, and a resistance band.
   Everything stays knee-friendly: shallow, pain-free bending, no jumping, no deep lunges.

   Each plan day gets its own home workout. The app picks one per day: first the entry made
   for that exact theme (`forTheme`), otherwise the one whose `tags` best match the theme,
   preferring one not already used that week. James can edit any of them in the app
   (Plan > a day > Edit home version). */
window.HOME_LIBRARY = [
  { id: 'strength-a', forTheme: 'Strength A: Thighs & Push', tags: ['strength', 'thigh', 'push', 'leg', 'chest'],
    theme: 'Thighs & push at home', total: '30 min',
    tip: '<strong>No machines, so slow it down:</strong> 3 seconds on the way down makes bodyweight hard enough to count.',
    warmup: [
      { name: 'March on the spot', note: 'Swing your arms, knees to a comfortable height', sets: '3 min' },
      { name: 'Glute bridge', note: '', sets: '15 reps' },
      { name: 'Straight leg raise', note: 'Thigh tight, lift to the height of the other knee', sets: '10 each side' }],
    main: [
      { name: 'Chair Squat (bodyweight)', note: 'Sit to a chair and stand, slowly. Only as low as is pain-free', sets: '3 × 12' },
      { name: 'Wall Sit', note: 'Only as low as is comfortable', sets: '3 × 20s' },
      { name: 'Band Knee Extension', note: 'Band round a table leg behind the knee. Straighten fully and squeeze', sets: '3 × 15 each' },
      { name: 'Incline Push-Up (hands on bench or table)', note: 'Higher is easier', sets: '3 × 10' },
      { name: 'Plank', note: 'Knees down if you need to', sets: '3 × 20s' }],
    finisher: [
      { name: 'Quad stretch', note: '', sets: '30s each side' },
      { name: 'Hamstring stretch', note: '', sets: '30s each side' }] },

  { id: 'strength-b', forTheme: 'Strength B: Thighs & Pull', tags: ['strength', 'thigh', 'pull', 'leg', 'back'],
    theme: 'Thighs & back at home', total: '30 min',
    tip: '<strong>Thigh day for the knee:</strong> slow and controlled beats deep and fast.',
    warmup: [
      { name: 'March on the spot', note: '', sets: '3 min' },
      { name: 'Glute bridge', note: '', sets: '15 reps' },
      { name: 'Band knee extension', note: '', sets: '15 each side' }],
    main: [
      { name: 'Step-Up (low step, bodyweight)', note: 'Bottom stair. Push through the whole foot of the top leg', sets: '3 × 8 each' },
      { name: 'Single-Leg Glute Bridge', note: 'Pause 2 seconds at the top', sets: '3 × 10 each' },
      { name: 'Straight Leg Raise', note: 'Thigh tight the whole time', sets: '3 × 12 each' },
      { name: 'Band Row', note: 'Band round a post or door handle, squeeze the shoulder blades', sets: '3 × 12' },
      { name: 'Superman', note: 'Face down, lift arms and legs a little', sets: '3 × 10' },
      { name: 'Dead Bug', note: 'Lower back stays on the floor', sets: '3 × 8 each' }],
    finisher: [
      { name: 'Quad stretch', note: '', sets: '30s each side' },
      { name: 'Glute stretch', note: '', sets: '30s each side' }] },

  { id: 'cardio', forTheme: 'Cardio (low impact)', tags: ['cardio', 'low impact'],
    theme: 'Cardio from home', total: '30 min',
    tip: '<strong>Walking counts:</strong> in the trials, light, moderate and hard cardio lost weight at about the same rate per minute.',
    warmup: [],
    main: [
      { name: 'Brisk walk or bike ride', note: 'Out the front door. Flat route, a pace where you can talk but not sing', sets: '30 min' }],
    finisher: [
      { name: 'Band knee extension', note: '', sets: '2 × 15 each side' },
      { name: 'Quad stretch', note: '', sets: '30s each side' },
      { name: 'Calf stretch', note: 'Against a wall', sets: '30s each side' }] },

  { id: 'cardio-long', forTheme: 'Cardio (longer, low impact)', tags: ['cardio', 'longer'],
    theme: 'Longer cardio from home', total: '45 min',
    tip: '<strong>Make it social:</strong> a walk or ride with someone is easier to stick to.',
    warmup: [],
    main: [
      { name: 'Brisk walk or bike ride', note: 'Flat route if you can', sets: '40–45 min' }],
    finisher: [
      { name: 'Quad stretch', note: '', sets: '30s each side' },
      { name: 'Hamstring stretch', note: '', sets: '30s each side' }] }
];

// Starting data: the exercise library and Max's 5 gym sessions (plan v2).
// Everything here is copied into the app's own storage on first run and is fully editable afterwards.
'use strict';

const MUSCLES = ['chest', 'back', 'traps', 'shoulders', 'rear delts', 'biceps', 'triceps', 'forearms',
  'quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'core'];

const MUSCLE_GROUPS = {
  chest: 'chest', back: 'back', traps: 'back', shoulders: 'shoulders', 'rear delts': 'shoulders',
  biceps: 'arms', triceps: 'arms', forearms: 'arms', quads: 'legs', hamstrings: 'legs',
  glutes: 'legs', calves: 'legs', adductors: 'legs', core: 'core'
};

const EQUIPMENT = ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight', 'band', 'plate', 'other'];

// Load types decide which fields a set has:
// weight = kg + reps, added = added kg + reps (weighted bodyweight moves),
// reps = reps only, time = seconds, distance = km + time, check = tick list.
const LOAD_TYPES = {
  weight: 'kg × reps', added: 'added kg × reps', reps: 'reps only',
  time: 'seconds (hold)', distance: 'distance + time (run)', check: 'checklist'
};

// [id, name, loadType, equipment, primary, secondary[], unilateral, tags[], step, priority]
const SEED_EXERCISES = [
  ['weighted-pull-up', 'Weighted pull-up', 'added', 'bodyweight', 'back', ['biceps'], false, [], 1.25, true],
  ['oh-cable-triceps-ext', 'Overhead cable triceps extension', 'weight', 'cable', 'triceps', [], false, [], 2.5],
  ['weighted-dip', 'Weighted dip', 'added', 'bodyweight', 'triceps', ['chest', 'shoulders'], false, [], 1.25, true],
  ['weighted-dip-chest', 'Weighted dip, chest lean', 'added', 'bodyweight', 'chest', ['triceps', 'shoulders'], false, [], 1.25, true],
  ['incline-db-curl', 'Incline dumbbell curl', 'weight', 'dumbbell', 'biceps', [], true, [], 2],
  ['face-pull', 'Face pull', 'weight', 'cable', 'rear delts', ['back', 'traps'], false, ['Longevity'], 2.5],
  ['lateral-raise', 'Lateral raise', 'weight', 'dumbbell', 'shoulders', [], false, [], 2],
  ['hanging-knee-raise', 'Hanging knee raise', 'reps', 'bodyweight', 'core', [], false, [], 0],
  ['l-sit', 'L-sit hold', 'time', 'bodyweight', 'core', [], false, [], 0],
  ['bulgarian-split-squat', 'Weighted Bulgarian split squat', 'weight', 'dumbbell', 'quads', ['glutes'], true, [], 2, true],
  ['standing-calf-raise', 'Standing calf raise', 'weight', 'machine', 'calves', [], false, [], 2.5],
  ['romanian-deadlift', 'Romanian deadlift', 'weight', 'barbell', 'hamstrings', ['glutes', 'back'], false, [], 2.5],
  ['leg-extension', 'Leg extension', 'weight', 'machine', 'quads', [], false, [], 2.5],
  ['copenhagen-plank', 'Copenhagen plank', 'time', 'bodyweight', 'adductors', ['core'], true, ['Longevity'], 0],
  ['decline-sit-up', 'Weighted decline sit-up', 'weight', 'plate', 'core', [], false, [], 2.5],
  ['incline-bench', 'Incline bench press', 'weight', 'barbell', 'chest', ['shoulders', 'triceps'], false, [], 2.5],
  ['seated-cable-row', 'Seated cable row', 'weight', 'cable', 'back', ['biceps'], false, [], 2.5],
  ['single-arm-db-row', 'Single-arm dumbbell row', 'weight', 'dumbbell', 'back', ['biceps'], true, [], 2],
  ['banded-external-rotation', 'Banded external rotation', 'reps', 'band', 'rear delts', [], true, ['Longevity'], 0],
  ['bench-press', 'Bench press', 'weight', 'barbell', 'chest', ['triceps', 'shoulders'], false, [], 2.5],
  ['deadlift', 'Deadlift', 'weight', 'barbell', 'hamstrings', ['glutes', 'back', 'traps'], false, [], 5],
  ['overhead-press', 'Overhead press', 'weight', 'barbell', 'shoulders', ['triceps'], false, [], 2.5],
  ['plank', 'Plank', 'time', 'bodyweight', 'core', [], false, [], 0],
  ['dead-bug', 'Dead bug', 'reps', 'bodyweight', 'core', [], false, [], 0],
  ['side-plank', 'Side plank', 'time', 'bodyweight', 'core', [], true, [], 0],
  ['cable-flexion-row', 'Cable flexion row', 'weight', 'cable', 'back', ['biceps'], false, [], 2.5],
  ['hip-abduction', 'Hip abduction machine', 'weight', 'machine', 'glutes', [], false, [], 2.5],
  ['reverse-preacher-curl', 'Reverse-grip preacher curl', 'weight', 'barbell', 'biceps', ['forearms'], false, [], 2.5],
  ['mobility-block', 'Mobility block', 'check', 'other', null, [], false, ['Longevity'], 0],
  ['run', 'Run', 'distance', 'other', null, [], false, [], 0],
  // Common lifts beyond the plan
  ['back-squat', 'Back squat', 'weight', 'barbell', 'quads', ['glutes'], false, [], 2.5],
  ['front-squat', 'Front squat', 'weight', 'barbell', 'quads', ['core'], false, [], 2.5],
  ['goblet-squat', 'Goblet squat', 'weight', 'dumbbell', 'quads', ['glutes'], false, [], 2],
  ['leg-press', 'Leg press', 'weight', 'machine', 'quads', ['glutes'], false, [], 5],
  ['hip-thrust', 'Hip thrust', 'weight', 'barbell', 'glutes', ['hamstrings'], false, [], 5],
  ['leg-curl', 'Leg curl', 'weight', 'machine', 'hamstrings', [], false, [], 2.5],
  ['walking-lunge', 'Walking lunge', 'weight', 'dumbbell', 'quads', ['glutes'], true, [], 2],
  ['hip-adduction', 'Hip adduction machine', 'weight', 'machine', 'adductors', [], false, [], 2.5],
  ['seated-calf-raise', 'Seated calf raise', 'weight', 'machine', 'calves', [], false, [], 2.5],
  ['pull-up', 'Pull-up', 'reps', 'bodyweight', 'back', ['biceps'], false, [], 0],
  ['chin-up', 'Chin-up', 'reps', 'bodyweight', 'back', ['biceps'], false, [], 0],
  ['lat-pulldown', 'Lat pulldown', 'weight', 'cable', 'back', ['biceps'], false, [], 2.5],
  ['barbell-row', 'Barbell row', 'weight', 'barbell', 'back', ['biceps', 'rear delts'], false, [], 2.5],
  ['db-bench', 'Dumbbell bench press', 'weight', 'dumbbell', 'chest', ['triceps', 'shoulders'], false, [], 2],
  ['incline-db-press', 'Incline dumbbell press', 'weight', 'dumbbell', 'chest', ['shoulders', 'triceps'], false, [], 2],
  ['cable-fly', 'Cable fly', 'weight', 'cable', 'chest', [], false, [], 2.5],
  ['push-up', 'Push-up', 'reps', 'bodyweight', 'chest', ['triceps', 'shoulders'], false, [], 0],
  ['db-shoulder-press', 'Dumbbell shoulder press', 'weight', 'dumbbell', 'shoulders', ['triceps'], false, [], 2],
  ['rear-delt-fly', 'Rear delt fly', 'weight', 'dumbbell', 'rear delts', [], false, [], 2],
  ['barbell-curl', 'Barbell curl', 'weight', 'barbell', 'biceps', ['forearms'], false, [], 2.5],
  ['hammer-curl', 'Hammer curl', 'weight', 'dumbbell', 'biceps', ['forearms'], true, [], 2],
  ['cable-curl', 'Cable curl', 'weight', 'cable', 'biceps', [], false, [], 2.5],
  ['triceps-pushdown', 'Triceps pushdown', 'weight', 'cable', 'triceps', [], false, [], 2.5],
  ['skull-crusher', 'Skull crusher', 'weight', 'barbell', 'triceps', [], false, [], 2.5],
  ['shrug', 'Dumbbell shrug', 'weight', 'dumbbell', 'traps', ['forearms'], false, [], 2],
  ['cable-crunch', 'Cable crunch', 'weight', 'cable', 'core', [], false, [], 2.5],
  ['ab-wheel', 'Ab wheel rollout', 'reps', 'other', 'core', [], false, [], 0],
  ['farmer-carry', 'Farmer carry', 'time', 'dumbbell', 'forearms', ['core', 'back'], false, [], 0]
];

function seedExercises() {
  return SEED_EXERCISES.map(([id, name, loadType, equipment, primary, secondary, unilateral, tags, step, priority]) => ({
    id, name, loadType, equipment, primary, secondary, unilateral, tags, step,
    priority: !!priority, custom: false, archived: false, notes: ''
  }));
}

// Template item: ex (exercise id), alts (either/or ids), ss (superset with previous item),
// section, sets, lo/hi (rep or second range), perSide, rest (s), checklist (mobility).
function t(ex, sets, lo, hi, more = {}) {
  return Object.assign({ ex, alts: [], ss: false, section: 'main', sets, lo, hi, perSide: false, rest: 90 }, more);
}

// Plan version: bump when the starting sessions change, so existing installs can be offered the new plan.
const PLAN_VERSION = 2;

// Gym 1-5. Ids are kept stable for past workouts: tpl-4 was the long session (now Gym 5), tpl-5 is the new Gym 4.
function seedTemplates() {
  const ss = { ss: true };
  const list = [
    { id: 'tpl-1', name: 'Gym 1', subtitle: 'Upper, back & arms', durMin: 35, durMax: 35, items: [
      t('weighted-pull-up', 4, 6, 8, { rest: 120 }),
      t('oh-cable-triceps-ext', 3, 10, 12, ss),
      t('weighted-dip', 3, 8, 10, { rest: 120 }),
      t('incline-db-curl', 3, 10, 12, ss),
      t('face-pull', 4, 15, 15),
      t('lateral-raise', 4, 12, 15, ss),
      t('hanging-knee-raise', 2, null, null, { section: 'finisher', alts: ['l-sit'] })
    ] },
    { id: 'tpl-2', name: 'Gym 2', subtitle: 'Lower & core', durMin: 35, durMax: 40, items: [
      t('leg-curl', 3, 12, 12),
      t('bulgarian-split-squat', 4, 8, 8, { perSide: true, rest: 120 }),
      t('leg-extension', 3, 12, 15),
      t('hip-abduction', 3, 12, 15, ss),
      t('standing-calf-raise', 4, 12, 15),
      t('decline-sit-up', 3, 12, 12, ss),
      t('copenhagen-plank', 2, 20, 30, { section: 'finisher', perSide: true, rest: 45 })
    ] },
    { id: 'tpl-3', name: 'Gym 3', subtitle: 'Upper, chest & back', durMin: 35, durMax: 35, items: [
      t('incline-bench', 4, 6, 8, { rest: 120 }),
      t('cable-flexion-row', 4, 10, 12, ss),
      t('weighted-dip-chest', 3, 8, 10, { rest: 120 }),
      t('seated-cable-row', 3, 10, 12, ss),
      t('oh-cable-triceps-ext', 3, 12, 12),
      t('reverse-preacher-curl', 3, 10, 12, ss),
      t('banded-external-rotation', 2, 15, 15, { section: 'finisher', perSide: true, rest: 45 })
    ] },
    { id: 'tpl-5', name: 'Gym 4', subtitle: 'Glutes, hamstrings, chest, delts & traps', durMin: 40, durMax: 45, items: [
      t('hip-thrust', 4, 8, 10, { rest: 120 }),
      t('cable-fly', 3, 12, 15, ss),
      t('leg-curl', 4, 10, 12),
      t('rear-delt-fly', 4, 15, 15, ss),
      t('back-squat', 3, 8, 10, { rest: 150 }),
      t('lateral-raise', 4, 12, 15, ss),
      t('seated-calf-raise', 4, 12, 15),
      t('shrug', 4, 10, 12, ss)
    ] },
    { id: 'tpl-4', name: 'Gym 5', subtitle: 'Long session, full body', durMin: 60, durMax: 90, items: [
      t('bench-press', 4, 5, 6, { rest: 150 }),
      t('weighted-pull-up', 4, 6, 8, { rest: 150 }),
      t('bulgarian-split-squat', 3, 8, 8, { perSide: true, rest: 120 }),
      t('deadlift', 3, 6, 8, { alts: ['romanian-deadlift'], rest: 180 }),
      t('overhead-press', 3, 8, 10, { rest: 120 }),
      t('oh-cable-triceps-ext', 3, 12, 12),
      t('incline-db-curl', 3, 12, 12, ss),
      t('standing-calf-raise', 3, 15, 15),
      t('shrug', 3, 10, 12, ss),
      t('plank', 2, 30, 45, { section: 'circuit', rest: 0 }),
      t('dead-bug', 2, 10, 10, { section: 'circuit', ss: true, rest: 0 }),
      t('side-plank', 2, 20, 30, { section: 'circuit', ss: true, perSide: true, rest: 60 }),
      t('mobility-block', 1, null, null, { section: 'mobility', rest: 0,
        checklist: ['Couch stretch', '90/90 hips', 'T-spine rotations', 'Shoulder CARs'] })
    ] }
  ];
  // Item ids follow the template id, so saved either/or choices (e.g. RDL instead of deadlift) carry over.
  return list.map(tp => Object.assign({ notes: '' }, tp, {
    items: tp.items.map((it, j) => Object.assign({ id: 'ti-' + tp.id.slice(4) + '-' + j }, it))
  }));
}

// Library fixes that came with plan v2. Each applies only if that exercise still has its original v1 values,
// so anything Max edited himself is left alone.
const PLAN2_LIBRARY_FIXES = [
  { id: 'shrug', from: { primary: 'back', name: 'Shrug' }, to: { primary: 'traps', name: 'Dumbbell shrug' } },
  { id: 'face-pull', from: { secondary: ['back'] }, to: { secondary: ['back', 'traps'] } },
  { id: 'deadlift', from: { secondary: ['glutes', 'back'] }, to: { secondary: ['glutes', 'back', 'traps'] } }
];

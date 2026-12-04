/* Swap options for when an exercise can't be done (machine taken, it hurts, no equipment).
   Every option works the same main muscles and is chosen to go easy on a knee that has had surgery:
   no jumping, no deep or twisting knee bends, and shallow, pain-free range on anything that loads the knee.
   Matched by exercise name, first match wins. The last entries match by muscle words so exercises
   from a new plan still get options. */
window.ALTS = [
  { m: /leg extension/, muscle: 'Quads (front of the thigh)', alts: [
    { name: 'Wall Sit', why: 'Holds the quads at a fixed, comfortable angle. You choose how low.' },
    { name: 'Band Knee Extension', why: 'Straightens the knee against a band. Very gentle, great for the muscle just above the knee.' },
    { name: 'Straight Leg Raise', why: 'Quad work with the knee kept straight, so no bending load at all.' }] },
  { m: /leg press/, muscle: 'Quads and glutes', alts: [
    { name: 'Box Squat to Bench (bodyweight)', why: 'Same push through the legs, depth set by the bench height.' },
    { name: 'Wall Sit', why: 'Quads and glutes with no movement at the knee.' },
    { name: 'Glute Bridge', why: 'Glutes and hamstrings lying down if the knee isn’t happy bending today.' }] },
  { m: /box squat|chair squat|squat/, muscle: 'Quads and glutes', alts: [
    { name: 'Leg Press', why: 'Same movement on a machine, back supported. Set a short range.' },
    { name: 'Wall Sit', why: 'Static hold at a depth you choose.' },
    { name: 'Glute Bridge', why: 'Glutes with the knee barely bending.' }] },
  { m: /wall sit/, muscle: 'Quads', alts: [
    { name: 'Straight Leg Raise', why: 'Quads with the knee kept straight.' },
    { name: 'Band Knee Extension', why: 'Gentle quad work through the last bit of straightening.' }] },
  { m: /step up/, muscle: 'Quads and glutes, one leg at a time', alts: [
    { name: 'Leg Press (one leg at a time)', why: 'One leg at a time, seated, with a short range.' },
    { name: 'Single-Leg Glute Bridge', why: 'One-sided glute work lying down.' },
    { name: 'Box Squat to Bench (bodyweight)', why: 'Both legs, depth set by the bench.' }] },
  { m: /leg curl/, muscle: 'Hamstrings', alts: [
    { name: 'Lying Leg Curl', why: 'Same muscle, lying face down.' },
    { name: 'Glute Bridge', why: 'Hamstrings and glutes from the floor.' },
    { name: 'Ball Leg Curl', why: 'Heels on a gym ball, roll it in and out from a bridge.' }] },
  { m: /band knee extension|straight leg raise/, muscle: 'Quads', alts: [
    { name: 'Wall Sit', why: 'Quad hold at a comfortable depth.' },
    { name: 'Leg Extension (machine)', why: 'Same muscle with a light weight and a pain-free range.' }] },
  { m: /glute bridge/, muscle: 'Glutes and hamstrings', alts: [
    { name: 'Hip Thrust Machine', why: 'Same movement with a pad over the hips.' },
    { name: 'Single-Leg Glute Bridge', why: 'Harder version, one leg at a time.' }] },
  { m: /chest press|push up|bench/, muscle: 'Chest, shoulders and triceps', alts: [
    { name: 'Incline Push-Up (hands on bench or table)', why: 'Same push, bodyweight. Higher is easier.' },
    { name: 'Dumbbell Floor Press', why: 'Lying on the floor, light dumbbells.' },
    { name: 'Pec Deck', why: 'Chest on a machine.' }] },
  { m: /shoulder press/, muscle: 'Shoulders', alts: [
    { name: 'Seated Dumbbell Press', why: 'Same push overhead with dumbbells, seated.' },
    { name: 'Machine Lateral Raise', why: 'Side of the shoulders on a machine.' }] },
  { m: /pulldown|pull up/, muscle: 'Back (lats)', alts: [
    { name: 'Seated Cable Row', why: 'Back work, seated.' },
    { name: 'Chest-Supported Machine Row', why: 'Chest pad takes the load off the lower back.' }] },
  { m: /row/, muscle: 'Upper back', alts: [
    { name: 'Chest-Supported Machine Row', why: 'Same pull with a chest pad.' },
    { name: 'Lat Pulldown', why: 'Back work, seated, knees under a pad.' },
    { name: 'Band Row', why: 'Band round a post, no gym needed.' }] },
  { m: /plank/, muscle: 'Core', alts: [
    { name: 'Dead Bug', why: 'Core control lying on your back, no weight on the knees.' },
    { name: 'Side Plank (knees down)', why: 'Side of the core.' }] },
  { m: /dead bug|crunch/, muscle: 'Core', alts: [
    { name: 'Plank', why: 'Knees down if you need to.' },
    { name: 'Reverse Crunch', why: 'Lower-belly core work lying down.' }] },
  { m: /bike|cross trainer|rowing|swim|walk/, muscle: 'Cardio', alts: [
    { name: 'Swim', why: 'The water takes your weight off the knee.' },
    { name: 'Stationary Bike', why: 'Low impact. Set the seat so the knee is only slightly bent at the bottom.' },
    { name: 'Brisk walk on flat ground', why: 'Walking counts as much per minute as harder cardio for weight.' }] },
  // By muscle, for exercises from future plans.
  { m: /quad|leg|thigh|lunge/, muscle: 'Legs', alts: [
    { name: 'Leg Press', why: 'Legs on a machine with a short, pain-free range.' },
    { name: 'Wall Sit', why: 'No movement at the knee.' }] },
  { m: /hamstring|glute|hip/, muscle: 'Glutes and hamstrings', alts: [
    { name: 'Glute Bridge', why: 'From the floor, knee barely bending.' },
    { name: 'Seated Leg Curl (machine)', why: 'Hamstrings on a machine.' }] },
  { m: /back|lat|pull/, muscle: 'Back', alts: [
    { name: 'Seated Cable Row', why: 'Back work, seated.' },
    { name: 'Lat Pulldown', why: 'Back work, seated.' }] },
  { m: /core|ab|oblique/, muscle: 'Core', alts: [
    { name: 'Dead Bug', why: 'Core control lying down.' },
    { name: 'Plank', why: 'Knees down if you need to.' }] }
];

/* How-to guides for the info button. Matched by exercise name, first match wins, so a new plan
   with similar names still finds them. `img` names a folder in guides/ (photos from the public-domain
   Free Exercise DB, github.com/yuhonas/free-exercise-db). Steps are written for this app. */
window.GUIDES = [
  { m: /single leg hip thrust|single leg glute bridge/, img: 'Single_Leg_Glute_Bridge', photoNote: 'Photo shows the floor version. Same idea with your upper back on a bench.', steps: [
    'Sit with your upper back against a bench, one foot flat on the floor, the other leg lifted.',
    'Push through the heel of the planted foot and lift your hips until your body is flat from shoulders to knee.',
    'Squeeze the glute at the top for a second, keeping your ribs down.',
    'Lower slowly until your hips are just above the floor. Finish all reps, then switch legs.'],
    watch: 'Hips stay level. If one side drops, shorten the range.' },
  { m: /hip thrust/, img: 'Barbell_Hip_Thrust', steps: [
    'Sit on the floor with your upper back (just below the shoulder blades) against a bench. Roll the bar over your hips, with a pad. On a machine, set the pad across your hips.',
    'Feet flat, about hip width, knees bent so your shins are vertical at the top.',
    'Tuck your chin, then drive through your heels to lift your hips until your body is flat from shoulders to knees.',
    'Squeeze your glutes hard for a second at the top, then lower under control.'],
    watch: 'Hands just steady the bar, they don’t grip hard. Don’t arch your lower back at the top: ribs stay down.' },
  { m: /bridge march/, img: 'Butt_Lift_Bridge', steps: [
    'Lie on your back, knees bent, feet flat, arms by your sides.',
    'Lift your hips into a bridge.',
    'Keeping your hips level and high, lift one foot a few centimetres, put it down, then lift the other.',
    'Each lift counts as one rep on that side.'],
    watch: 'Hips shouldn’t drop or twist as you march.' },
  { m: /glute bridge/, img: 'Butt_Lift_Bridge', steps: [
    'Lie on your back, knees bent, feet flat and hip-width apart, arms by your sides.',
    'Flatten your lower back gently into the floor, then push through your heels to lift your hips.',
    'Stop when your body is in a straight line from shoulders to knees and squeeze your glutes.',
    'For a hold, stay there for the time shown and keep breathing. Otherwise lower slowly and repeat.'],
    watch: 'Feel it in your glutes, not your lower back or hamstrings. Move your feet a little closer if your hamstrings cramp.' },
  { m: /monster walk/, img: 'Monster_Walk', steps: [
    'Put a mini band around your ankles. Feet hip-width, knees slightly bent, hips back a little.',
    'Step forward and out at a diagonal with one foot, then the other, keeping tension on the band.',
    'Take the steps shown, then walk backwards the same way.'],
    watch: 'Don’t let your knees cave inward.' },
  { m: /lateral walk|band walk|banded walk|band.*lateral/, img: 'Monster_Walk', photoNote: 'Photo shows the start position. Step sideways instead of forwards.', steps: [
    'Put a mini band around your ankles or just above your knees.',
    'Stand in a quarter squat: feet hip-width, hips back, chest up.',
    'Step sideways with one foot, then follow with the other without letting the band go slack.',
    'Take the steps shown in one direction, then come back the other way.'],
    watch: 'Stay low the whole time and keep your toes pointing forward.' },
  { m: /leg swing/, steps: [
    'Stand side-on to a wall and hold it lightly with one hand.',
    'Swing the outside leg forward and back in a relaxed, smooth arc. Let the range grow each swing.',
    'Then face the wall and swing the leg side to side across your body.',
    'Switch legs.'],
    watch: 'Keep your upper body still. This is a warm-up, so no forcing the range.' },
  { m: /cat cow/, img: 'Cat_Stretch', steps: [
    'Start on hands and knees: hands under shoulders, knees under hips.',
    'Breathe in and let your belly drop and chest lift (cow).',
    'Breathe out and round your back up toward the ceiling, tucking your chin and tailbone (cat).',
    'Move slowly between the two.'],
    watch: 'If your wrist or elbow is sore on the floor, do it on your forearms instead.' },
  { m: /romanian deadlift|rdl/, img: 'Romanian_Deadlift', photoNote: 'Photo shows a barbell. With dumbbells, hold them in front of your thighs.', steps: [
    'Stand tall holding the dumbbells in front of your thighs, using lifting straps. Feet hip-width, knees soft.',
    'Push your hips back as if closing a car door with your bum. The weights slide down close to your legs.',
    'Go down until you feel a strong stretch in your hamstrings, usually around mid-shin, with your back flat.',
    'Drive your hips forward to stand up and squeeze your glutes at the top.'],
    watch: 'Back stays flat, never rounded. With straps the grip stays light, which protects the elbow.' },
  { m: /bulgarian|split squat/, img: 'Split_Squat_with_Dumbbells', steps: [
    'Stand about a stride in front of a bench and rest the top of your back foot on it.',
    'Hold the dumbbells at your sides, arms long and relaxed.',
    'Lower straight down until your back knee nearly touches the floor.',
    'Push through your front heel to stand back up. Finish all reps, then switch legs.'],
    watch: 'Leaning your chest slightly forward puts more work into the glute. Front knee tracks over your toes.' },
  { m: /pull through/, img: 'Pull_Through', steps: [
    'Set a rope on a low cable. Face away from the machine and hold the rope between your legs, loosely in your fingertips.',
    'Walk forward a couple of steps so the weight lifts. Feet a little wider than hips.',
    'Push your hips back and let the rope pull your hands back between your legs, back flat.',
    'Drive your hips forward to stand tall and squeeze your glutes. Your arms just hang on.'],
    watch: 'This is a hip movement, not a pull with the arms. Light grip keeps the elbow out of it.' },
  { m: /leg curl/, img: 'Seated_Leg_Curl', steps: [
    'Adjust the machine so your knees line up with its pivot and the pad sits just above your heels.',
    'Lower the thigh pad so it holds your legs down snugly.',
    'Curl your heels down and back as far as you can, and pause.',
    'Let the weight come back up slowly.'],
    watch: 'Hold the handles lightly. Don’t let the stack slam between reps.' },
  { m: /hip flexor stretch|kneeling hip flexor/, img: 'Kneeling_Hip_Flexor', steps: [
    'Kneel on one knee (use a pad), other foot flat in front.',
    'Tuck your tailbone under and squeeze the glute of the kneeling leg.',
    'Shift your hips forward slightly until you feel a stretch at the front of the kneeling hip.',
    'Hold for the time shown, breathing slowly, then switch sides.'],
    watch: 'Don’t arch your lower back to go further. The tuck is what makes the stretch work.' },
  { m: /glute stretch|figure 4|pigeon/, img: 'Seated_Glute', steps: [
    'Sit tall on the floor or a bench.',
    'Cross one ankle over the opposite knee, making a figure 4.',
    'Keep your back straight and lean your chest forward until you feel a stretch in the glute of the crossed leg.',
    'Hold, then switch sides.'] },
  { m: /pull apart/, img: 'Band_Pull_Apart', steps: [
    'Hold a light band in front of you at shoulder height, hands shoulder-width apart, arms straight.',
    'Pull the band apart by squeezing your shoulder blades together, until it touches your chest.',
    'Return slowly.'],
    watch: 'Keep it light and your grip relaxed. Shoulders stay down away from your ears.' },
  { m: /arm circle/, img: 'Arm_Circles', steps: [
    'Stand tall with your arms out to the sides at shoulder height.',
    'Make small circles, gradually getting bigger.',
    'Halfway through, reverse the direction.'] },
  { m: /thoracic|t spine|open book/, steps: [
    'Lie on your side with your knees bent to 90 degrees and stacked, arms straight out in front, palms together.',
    'Keep your knees together and sweep your top arm up and over to the other side, opening your chest to the ceiling.',
    'Follow your hand with your eyes, breathe out, then bring it back.',
    'Do the reps shown, then switch sides.'],
    watch: 'The movement comes from your upper back. Knees stay glued together.' },
  { m: /chest press/, img: 'Leverage_Chest_Press', steps: [
    'Set the seat so the handles line up with the middle of your chest.',
    'Sit with your back flat against the pad and feet planted.',
    'Press the handles forward until your arms are almost straight, then return slowly until you feel a light stretch across your chest.'],
    watch: 'If the machine has a neutral (palms-facing) handle, use it. Don’t lock your elbows hard.' },
  { m: /squat to row|squat row/, steps: [
    'Set a cable at chest height with a neutral handle or rope. Face the machine and step back until your arms are straight.',
    'Squat down, keeping your arms straight.',
    'Stand up and, as you reach the top, row the handle to your lower ribs.',
    'Straighten your arms as you go into the next squat.'],
    watch: 'Smooth and rhythmic, with a light grip.' },
  { m: /row/, img: 'Seated_Cable_Rows', steps: [
    'Sit with your feet on the platform and knees slightly bent. Hold the neutral (palms-facing) handle.',
    'Sit tall with your arms straight in front of you.',
    'Pull the handle to your lower ribs, squeezing your shoulder blades together and keeping your elbows close.',
    'Let your arms straighten slowly, without rounding forward.'],
    watch: 'Pull with your back, not your hands. A relaxed grip protects the elbow.' },
  { m: /shoulder press/, img: 'Leverage_Shoulder_Press', steps: [
    'Set the seat so the handles start at about shoulder height.',
    'Sit with your back against the pad and your core braced.',
    'Press up until your arms are nearly straight, then lower slowly back to shoulder height.'],
    watch: 'Don’t arch your lower back away from the pad. Neutral handles if there are any.' },
  { m: /pulldown/, img: 'Wide-Grip_Lat_Pulldown', photoNote: 'Photo shows a straight bar. Use the wide parallel/neutral handle where you can.', steps: [
    'Use the wide neutral (palms-facing) attachment. Sit with your thighs snug under the pads.',
    'Arms straight, lean back very slightly, chest up.',
    'Pull the handle down to your upper chest by driving your elbows down toward your sides.',
    'Let it rise slowly until your arms are straight again.'],
    watch: 'Avoid the close underhand grip: it loads the elbow most. Don’t yank with your arms.' },
  { m: /face pull/, img: 'Face_Pull', steps: [
    'Set a rope on a cable at about face height. Hold the ends with your thumbs pointing back toward you.',
    'Step back so your arms are straight, and stand tall.',
    'Pull the rope toward your face, splitting the ends apart and finishing with your hands beside your ears.',
    'Return slowly.'],
    watch: 'Keep it light. This is for posture, not strength.' },
  { m: /wrist flexion|wrist curl/, img: 'Seated_Dumbbell_Palms-Up_Wrist_Curl', photoNote: 'Photo shows a normal wrist curl. For the rehab version, only the lowering counts.', steps: [
    'Sit with your forearm resting on your thigh, palm up, wrist just past your knee, holding a light dumbbell or band.',
    'Use your other hand to help lift the weight up into a curled position.',
    'Remove the helping hand and lower the weight very slowly, over about 3 to 5 seconds.',
    'Repeat. Do both arms only if both need it.'],
    watch: 'Mild discomfort is common, sharp pain is not. Your physio sets the load and frequency, so this one never goes up by itself in the app.' },
  { m: /forearm.*stretch|flexor.*extensor/, img: 'Kneeling_Forearm_Stretch', steps: [
    'Flexor stretch: arm straight in front, palm up. Gently pull your fingers back toward you with the other hand.',
    'Extensor stretch: arm straight, palm down. Gently press the back of your hand toward you.',
    'Hold each for the time shown. Do both arms.'],
    watch: 'A gentle pull only. Stop if it pinches at the elbow.' },
  { m: /foam roll|forearm roll/, steps: [
    'Rest your forearm on a foam roller or ball, palm up.',
    'Roll slowly along the fleshy part of the forearm, from just below the elbow toward the wrist.',
    'Pause on tight spots for a few breaths.'],
    watch: 'Stay on the muscle belly. Don’t roll right over the tender spot where the tendon meets the elbow.' },
  { m: /bodyweight squat|^squats?$/, img: 'Bodyweight_Squat', steps: [
    'Stand with feet about shoulder-width, toes slightly out, arms in front.',
    'Sit your hips back and down as if onto a chair, chest up.',
    'Go as low as is comfortable with your heels down, then stand back up.'],
    watch: 'Knees follow the line of your toes.' },
  { m: /goblet/, img: 'Goblet_Squat', steps: [
    'Hold one dumbbell upright against your chest, hands cupping the top end, elbows tucked.',
    'Feet a little wider than shoulders, toes slightly out.',
    'Sit down between your heels, keeping your chest up and the weight close.',
    'Push through your whole foot to stand up.'],
    watch: 'Wrists stay straight and the weight stays touching your chest, which keeps the forearms relaxed.' },
  { m: /lunge/, img: 'Bodyweight_Walking_Lunge', photoNote: 'Photo shows bodyweight. Hold dumbbells at your sides.', steps: [
    'Stand tall, dumbbells at your sides if using them.',
    'Take a long step forward and lower until both knees are bent about 90 degrees, back knee just above the floor.',
    'Push through your front heel and bring your back foot forward into the next step.',
    'Keep alternating legs. Each step counts toward that leg’s reps.'],
    watch: 'Torso tall, front knee over the middle of your foot.' },
  { m: /kickback/, img: 'One-Legged_Cable_Kickback', steps: [
    'Attach an ankle strap to a low cable and put it on one ankle.',
    'Face the machine, hold the frame lightly, and hinge forward a little.',
    'Keeping your leg nearly straight, kick it back and slightly up, squeezing the glute.',
    'Return slowly. Finish all reps, then switch legs.'],
    watch: 'Move only at the hip. Don’t swing or arch your lower back to get higher.' },
  { m: /abduct/, img: 'Thigh_Abductor', steps: [
    'Sit in the machine with your back against the pad and the pads on the outside of your knees.',
    'Push your knees out as wide as you can and pause.',
    'Let them come back in slowly without letting the stack touch down.'],
    watch: 'Leaning your chest forward slightly targets the glutes more.' },
  { m: /step up.*knee|knee drive/, img: 'Step-up_with_Knee_Raise', steps: [
    'Stand facing a box or bench at about knee height.',
    'Step up with one foot and push through that heel to stand tall on the box.',
    'As you come up, drive the other knee up to hip height.',
    'Step back down slowly. Finish one side, then switch.'],
    watch: 'Push through the top leg. Don’t bounce off the back foot.' },
  { m: /step up/, img: 'Dumbbell_Step_Ups', steps: [
    'Stand facing a box or bench at about knee height, dumbbells at your sides if using them.',
    'Put one whole foot on the box and lean forward slightly.',
    'Push through that heel to stand up on the box.',
    'Step down slowly with the other foot. Finish one side, then switch.'],
    watch: 'The top leg does all the work.' },
  { m: /quad stretch/, img: 'Quad_Stretch', steps: [
    'Stand tall, holding something for balance.',
    'Bend one knee and hold that ankle behind you.',
    'Bring your knees together and tuck your tailbone until you feel the stretch at the front of the thigh.',
    'Hold, then switch.'] },
  { m: /90 90/, steps: [
    'Sit on the floor with your front leg bent 90 degrees in front of you and your back leg bent 90 degrees out to the side.',
    'Sit tall over your front shin.',
    'Lean your chest forward over the front shin until you feel a stretch in that hip.',
    'Hold, then swap the legs over to the other side.'],
    watch: 'Use your hands on the floor for support if you need to.' },
  { m: /ankle rock/, steps: [
    'Kneel on one knee with the other foot flat in front.',
    'Keeping that heel down, rock your knee forward over your toes.',
    'Come back and repeat. Switch sides.'] },
  { m: /dead bug/, img: 'Dead_Bug', steps: [
    'Lie on your back with your arms pointing to the ceiling and your knees bent 90 degrees above your hips.',
    'Press your lower back gently into the floor.',
    'Slowly lower one arm behind your head and the opposite leg toward the floor, without letting your back lift.',
    'Return and switch sides.'],
    watch: 'If your back lifts, don’t go as low. Breathe out as you reach.' },
  { m: /reverse crunch/, img: 'Reverse_Crunch', steps: [
    'Lie on your back, knees bent and lifted, arms by your sides.',
    'Curl your hips off the floor, bringing your knees toward your chest.',
    'Lower slowly until your hips touch down.'],
    watch: 'Small and controlled. Don’t swing your legs.' },
  { m: /bird dog/, steps: [
    'Start on hands and knees: hands under shoulders, knees under hips, back flat.',
    'Reach one arm forward and the opposite leg back until both are level with your body.',
    'Pause, bring them back in, then switch sides.'],
    watch: 'Hips stay square to the floor, as if balancing a cup on your lower back.' },
  { m: /child/, img: 'Childs_Pose', steps: [
    'Kneel and sit back on your heels, knees apart.',
    'Walk your hands forward and lower your chest toward the floor.',
    'Relax and breathe slowly into your back.'] },
  { m: /hip circle/, img: 'Standing_Hip_Circles', steps: [
    'Stand on one leg holding something for balance.',
    'Lift the other knee and draw big slow circles with it.',
    'Do the reps one way, then the other, then switch legs.'] },
  { m: /trap bar|sumo|deadlift/, img: 'Trap_Bar_Deadlift', steps: [
    'Trap bar: stand in the middle with feet hip-width. Sumo: wide stance, toes out, hands inside the knees.',
    'Put straps on and attach them to the handles or bar.',
    'Hips back, chest up, back flat. Take a breath and brace.',
    'Push the floor away and stand tall, squeezing your glutes. Lower the same way, hips back first.'],
    watch: 'Use straps regardless, so the grip and elbow aren’t the limit.' },
  { m: /good morning/, img: 'Band_Good_Morning', steps: [
    'Stand on a band with feet hip-width and loop the other end behind your neck or across your upper back.',
    'Knees soft, hands holding the band at your shoulders.',
    'Push your hips back and lean forward with a flat back, only as far as you can keep it flat.',
    'Drive your hips forward to stand back up.'],
    watch: 'Controlled range only. Don’t overarch your lower back at the top.' },
  { m: /calf raise/, img: 'Standing_Calf_Raises', steps: [
    'Stand on the machine or a step with the balls of your feet on the edge.',
    'Lower your heels for a stretch.',
    'Rise up as high as you can onto your toes, pause, then lower slowly.'] },
  { m: /hamstring stretch/, img: 'Hamstring_Stretch', steps: [
    'Lie on your back and lift one straight leg, holding behind the thigh or using a band or towel.',
    'Gently pull it toward you until you feel a stretch behind the thigh.',
    'Hold, then switch.'] },
  { m: /lower back|back release/, steps: [
    'Lie on your back and hug both knees to your chest.',
    'Gently rock side to side.',
    'Then let both knees fall to one side with your shoulders flat, and hold. Switch sides.'] },
  { m: /kettlebell|swing/, img: 'One-Arm_Kettlebell_Swings', photoNote: 'Photo shows one hand. Use both hands on the handle.', steps: [
    'Stand with feet a little wider than hips, the kettlebell on the floor in front of you.',
    'Hinge at the hips, grab the handle with both hands and hike it back between your legs.',
    'Snap your hips forward to stand tall. The bell floats up to about chest height.',
    'Let it swing back down and hinge into the next rep.'],
    watch: 'The hips do the work; the arms are just ropes. Use a lighter bell so the grip stays easy.' },
  { m: /walk|bike|cardio|treadmill/, steps: [
    'Go at a pace where you can still talk, but you’re a little out of breath.',
    'For an incline walk, set a gentle incline and don’t hold the handrails.',
    'For intervals, alternate about 30 to 60 seconds harder with 1 to 2 minutes easy.'] },
  { m: /stretch/, steps: [
    'Move through gentle stretches for your hips, hamstrings, quads, chest and back.',
    'Hold each one for about 20 to 30 seconds and breathe slowly.',
    'Include the kneeling hip flexor stretch.'] }
];

/* How-to guides for the info button. Matched by exercise name, first match wins, so a new plan
   with similar names still finds them. `img` names a folder in guides/ (photos from the public-domain
   Free Exercise DB, github.com/yuhonas/free-exercise-db). Steps are written for this app. */
window.GUIDES = [
  // Cardio warm-up and swap alternatives (alternatives.js). Kept first so they win over the general entries below.
  { m: /cardio warm up|treadmill or stair/, img: 'Walking_Treadmill', photoNote: 'Treadmill shown. The stair climber works the same way: steady pace, light hands.', steps: [
    'Pick the treadmill or the stair climber.',
    'Minutes 1 to 3: easy pace to get moving.',
    'Minutes 4 to 10: build to a pace where you’re warm and a little out of breath but can still talk. A gentle incline on the treadmill helps.',
    'Let your arms swing naturally. Rest your fingertips on the rail only if you need balance.'],
    watch: 'Don’t hang on to the handrails or grip them tightly; that loads the forearm. Skip the rowing machine, ski erg and arm bikes, which all load the grip.' },
  // Home / bodyweight versions (home-plan.js). Also kept ahead of the general entries.
  { m: /march on the spot|march in place|jog on the spot/, steps: [
    'Stand tall and march on the spot, lifting your knees to about hip height.',
    'Swing your arms naturally, hands relaxed.',
    'Build up the pace over the first minute until you feel warm.'], watch: 'Keep your hands open and loose; nothing to grip.' },
  { m: /single leg rdl|single leg romanian/, img: 'Romanian_Deadlift', photoNote: 'Photo shows the two-leg barbell version. At home, stand on one leg with your hands on your hips.', steps: [
    'Stand on one leg with a soft knee, hands on your hips.',
    'Hinge forward from the hip, letting the other leg reach straight back, until your body is close to level or you feel a strong hamstring stretch.',
    'Take 3 seconds on the way down, then squeeze your glute to stand back up.',
    'Finish all reps, then switch legs.'], watch: 'Keep your hips square to the floor. A fingertip on a wall for balance is fine; don’t grip anything.' },
  { m: /split squat.*sofa|split squat.*chair/, img: 'Split_Squat_with_Dumbbells', photoNote: 'Photo shows dumbbells. At home, no weight: hands on your hips.', steps: [
    'Stand about a big step in front of the sofa and rest the top of your back foot on the seat.',
    'Lower straight down until your front thigh is close to level, taking about 3 seconds.',
    'Push through your front heel to stand back up.',
    'Finish all reps, then switch legs.'], watch: 'Front knee follows your toes. Most of the weight stays on the front leg.' },
  { m: /^hip thrust.*sofa/, img: 'Barbell_Hip_Thrust', photoNote: 'Photo shows a barbell. At home, no weight: rest your hands on your hips.', steps: [
    'Sit on the floor with your upper back against the edge of the sofa, knees bent and feet flat.',
    'Push through your heels and lift your hips until your body is flat from shoulders to knees.',
    'Squeeze your glutes hard for 2 seconds at the top.',
    'Lower slowly and repeat.'], watch: 'Chin tucked and ribs down, so the movement comes from your hips, not your lower back.' },
  { m: /hamstring walkout/, img: 'Butt_Lift_Bridge', photoNote: 'Photo shows the bridge you start from.', steps: [
    'Lie on your back, knees bent, and lift into a glute bridge.',
    'Keeping your hips up, take small steps with your heels away from you until your legs are nearly straight.',
    'Walk them back in, still holding the bridge. That’s one rep.'], watch: 'If your hamstrings cramp, take smaller steps or don’t go as far.' },
  { m: /frog pump/, img: 'Butt_Lift_Bridge', photoNote: 'Photo shows a regular bridge. For frog pumps, put the soles of your feet together and let your knees fall out.', steps: [
    'Lie on your back with the soles of your feet together and your knees falling out to the sides.',
    'Push through the outsides of your feet and squeeze your glutes to lift your hips.',
    'Lower and repeat quickly, squeezing at the top of every rep.'] },
  { m: /wall slide/, steps: [
    'Stand with your back against a wall, feet a little in front of you.',
    'Put your forearms and the backs of your hands on the wall in a “goal post” shape.',
    'Slowly slide your arms up as far as you can while keeping them touching the wall, then back down.'], watch: 'Keep your ribs down and lower back close to the wall.' },
  { m: /incline push up/, img: 'Incline_Push-Up', photoNote: 'Photo shows a bench. A sturdy table, kitchen bench or the wall all work; higher is easier.', steps: [
    'Put your hands on the edge of a sturdy bench or table, a little wider than your shoulders, fingers turned slightly out.',
    'Walk your feet back until your body is in a straight line.',
    'Lower your chest towards the edge, elbows angled back at about 45 degrees.',
    'Push back up.'], watch: 'Stop if the inner elbow aches. Go higher (a wall) to make it easier, and keep your wrists straight under your shoulders.' },
  { m: /prone y t/, steps: [
    'Lie face down, forehead on a folded towel.',
    'Y: arms overhead in a Y, thumbs up. Lift your arms a few centimetres by squeezing your shoulder blades down and back. Lower.',
    'T: arms straight out to the sides, thumbs up. Lift and lower the same way.',
    'One Y plus one T is one rep.'], watch: 'Hands stay open. It’s a small movement; don’t arch your lower back to lift higher.' },
  { m: /snow angel/, steps: [
    'Lie face down, forehead on a folded towel, arms by your sides with palms down.',
    'Lift your hands just off the floor.',
    'Sweep your arms out wide and up overhead, like a snow angel, keeping them off the floor.',
    'Sweep them back down to your sides.'], watch: 'Slow and controlled. Hands stay relaxed.' },
  { m: /superman/, img: 'Superman', steps: [
    'Lie face down with your arms stretched overhead.',
    'Squeeze your glutes and lift your arms, chest and legs a few centimetres off the floor.',
    'Hold for the time shown, breathing normally, then lower.'], watch: 'Keep your neck long and look at the floor. Lift only as high as feels comfortable for your lower back.' },
  { m: /side plank/, img: 'Side_Bridge', photoNote: 'Photo shows the full version on the feet. Knees down is easier and works the same muscles.', steps: [
    'Lie on your side with your elbow under your shoulder and your knees bent behind you.',
    'Lift your hips until your body is straight from knees to head.',
    'Hold for the time shown, then switch sides.'], watch: 'Forearm flat and hand relaxed, not gripping the floor.' },
  { m: /forearm plank|^plank/, img: 'Plank', steps: [
    'Rest on your forearms with elbows under your shoulders and hands relaxed.',
    'Step your feet back so your body is in a straight line. Drop to your knees to make it easier.',
    'Squeeze your glutes and brace your stomach. Hold for the time shown.'], watch: 'Don’t let your hips sag. Hands flat or loosely together, never clenched fists.' },
  { m: /wall sit/, steps: [
    'Stand with your back flat against a wall.',
    'Walk your feet forward and slide down until your thighs are close to level with the floor and your knees are over your ankles.',
    'Hold for the time shown, hands resting on your thighs, then slide back up.'], watch: 'If your knees complain, don’t go as low.' },
  { m: /bodyweight good morning/, img: 'Band_Good_Morning', photoNote: 'Photo shows a band. At home, no band: hands lightly behind your head or crossed on your chest.', steps: [
    'Stand with feet hip-width apart, soft knees, hands lightly behind your head.',
    'Push your hips back and hinge forward with a flat back until you feel your hamstrings stretch.',
    'Squeeze your glutes to stand back up.'], watch: 'Controlled range only, and don’t arch your lower back at the top.' },
  { m: /curtsy lunge/, steps: [
    'Stand tall with your hands on your hips.',
    'Step one foot back and behind the other, like a curtsy, and bend both knees.',
    'Push through your front heel to stand back up.',
    'Finish all reps, then switch sides.'], watch: 'Keep your front knee in line with your toes.' },
  { m: /fire hydrant/, img: 'Glute_Kickback', photoNote: 'Photo shows the kneeling start position. Rest on your forearms, then lift the knee out to the side.', steps: [
    'Get on your forearms and knees, back flat.',
    'Keeping the knee bent, lift one leg out to the side as high as you can without tipping your hips.',
    'Lower slowly. Finish all reps, then switch sides.'] },
  { m: /squat to calf raise/, img: 'Bodyweight_Squat', steps: [
    'Squat down with your arms in front for balance.',
    'Stand up, and at the top keep going up onto your toes.',
    'Lower your heels and go straight into the next squat.'] },
  { m: /lunge with knee drive|lunge.*knee/, img: 'Step-up_with_Knee_Raise', photoNote: 'Photo shows a step-up with a knee raise. The knee drive at the end is the same.', steps: [
    'Step one foot back into a reverse lunge.',
    'Push through the front heel to stand, and drive the back knee up to hip height.',
    'Step straight back into the next lunge. Switch sides after all reps.'], watch: 'Use a wall for balance if you need it.' },
  { m: /mountain climber/, img: 'Mountain_Climbers', photoNote: 'Photo shows hands on the floor. With hands on a bench or table there’s much less load on the wrists.', steps: [
    'Put your hands on a sturdy bench or table and step back into a plank.',
    'Drive one knee towards your chest, then swap legs, at a steady pace.',
    'Keep going for the time shown.'], watch: 'Hips stay level. Slow down rather than let your back sag.' },
  { m: /skater/, steps: [
    'Stand on one leg with the other foot just off the floor.',
    'Hop or take a big step sideways onto the other foot, landing softly with a bent knee.',
    'Go back the other way. Each side counts as one.'], watch: 'No jumping needed: a wide side step works too.' },
  { m: /single leg glute bridge floor|single leg glute bridge hold/, img: 'Single_Leg_Glute_Bridge', steps: [
    'Lie on your back, knees bent, feet flat. Lift one foot off the floor.',
    'Push through the heel on the floor and lift your hips until your body is straight from shoulders to knee.',
    'For reps, lower slowly and repeat. For a hold, stay at the top for the time shown.',
    'Switch legs.'], watch: 'Keep your hips level.' },
  { m: /back extension/, img: 'Hyperextensions_Back_Extensions', steps: [
    'Set the pad just below your hip bones so you can bend freely at the hips. Hook your heels under the foot pads.',
    'Cross your arms on your chest.',
    'Hinge forward with a flat back until you feel a stretch in your hamstrings.',
    'Squeeze your glutes to lift back up until your body is in a straight line. Don’t go past straight.'],
    watch: 'Turning your toes out a little and squeezing your glutes makes it more of a glute exercise. Hold a light plate to your chest only once it gets easy.' },
  { m: /lying leg curl/, img: 'Lying_Leg_Curls', steps: [
    'Lie face down with the pad just above your heels and your knees just off the end of the bench.',
    'Rest your hands lightly on the handles.',
    'Curl your heels toward your bum, pause, then lower slowly.'],
    watch: 'Keep your hips pressed into the bench. Don’t grip the handles hard.' },
  { m: /stability ball|ball hamstring/, img: 'Ball_Leg_Curl', steps: [
    'Lie on your back with your heels on a stability ball, arms flat by your sides.',
    'Lift your hips into a bridge.',
    'Keeping your hips up, roll the ball toward you by bending your knees, then roll it back out.'],
    watch: 'Press your arms flat into the floor for balance, palms down, no gripping.' },
  { m: /leg press calf/, img: 'Calf_Press_On_The_Leg_Press_Machine', steps: [
    'Sit in the leg press with only the balls of your feet on the bottom edge of the plate. Legs nearly straight.',
    'Push the plate away by pointing your toes, pause, then lower your heels slowly for a stretch.'],
    watch: 'Keep the safety catches on and your knees soft.' },
  { m: /leg press/, img: 'Leg_Press', steps: [
    'Sit back in the leg press, feet hip-width on the plate. For one leg, put one foot in the middle of the plate. For "feet high", put them near the top.',
    'Release the safety catches. Rest your hands lightly on the side handles.',
    'Lower the plate until your knees are bent to about 90 degrees, keeping your lower back on the pad.',
    'Push through your heels to straighten your legs, without locking your knees.'],
    watch: 'If your lower back lifts off the pad at the bottom, don’t go as deep.' },
  { m: /smith machine (split|squat)/, img: 'Smith_Single-Leg_Split_Squat', photoNote: 'Photo shows a split squat with the back foot raised. Keep both feet on the floor if you prefer.', steps: [
    'Set the bar at shoulder height and step under it so it rests across your upper back, not your neck.',
    'Rest your hands on the bar wide, without gripping hard, and twist to unhook it.',
    'Squat or split-squat straight down, then stand back up.',
    'Twist the bar back onto the hooks at the end.'],
    watch: 'The rails steady the bar, so your hands only need to rest on it.' },
  { m: /reverse lunge/, img: 'Dumbbell_Rear_Lunge', photoNote: 'Photo shows dumbbells. Do it with no weight, hands on your hips.', steps: [
    'Stand tall with your hands on your hips.',
    'Step one foot back and lower until your back knee nearly touches the floor.',
    'Push through your front heel to bring the back foot in and stand up.',
    'Alternate legs, or finish one side first.'] },
  { m: /box squat/, img: 'Bodyweight_Squat', steps: [
    'Stand in front of a bench, feet shoulder-width.',
    'Sit back and down until you lightly touch the bench.',
    'Stand straight back up without rocking.'] },
  { m: /reverse pec deck/, img: 'Reverse_Machine_Flyes', steps: [
    'Sit facing the pad. Set the handles so your arms are straight out in front at shoulder height.',
    'Hold the vertical (neutral) handles lightly.',
    'Sweep your arms out and back until they’re in line with your body, squeezing your shoulder blades.',
    'Return slowly.'],
    watch: 'Light weight. Think of pushing back with your elbows, not pulling with your hands.' },
  { m: /pec deck/, img: 'Butterfly', photoNote: 'Photo shows the handle version. If the machine has upper-arm pads, push through those instead.', steps: [
    'Set the seat so your upper arms are level with your shoulders.',
    'Place your forearms against the pads (or hold the handles lightly).',
    'Bring the pads together in front of your chest and squeeze.',
    'Open back up slowly until you feel a light stretch.'],
    watch: 'Push with your forearms, not your hands.' },
  { m: /floor press/, steps: [
    'Lie on the floor, knees bent, holding light dumbbells above your chest with your palms facing each other.',
    'Lower until your upper arms touch the floor.',
    'Press back up.'],
    watch: 'Keep it light and the wrists straight. Stop if the inner elbow aches.' },
  { m: /smith machine bench/, steps: [
    'Lie on a bench under the Smith bar so it lines up with the middle of your chest.',
    'Hands a little wider than shoulders, wrists straight, grip relaxed. Twist to unhook.',
    'Lower the bar to your chest, then press it back up.'],
    watch: 'Light weight only, and stop if the elbow complains.' },
  { m: /machine row|chest supported/, img: 'Leverage_Iso_Row', steps: [
    'Set the seat so the handles are level with your lower chest. Chest against the pad.',
    'Take the neutral (palms-facing) handles with a relaxed grip.',
    'Row by driving your elbows back and squeezing your shoulder blades.',
    'Let your arms straighten slowly.'],
    watch: 'The pad holds you up, so the grip can stay light. Use straps if they help.' },
  { m: /lateral raise/, img: 'Side_Lateral_Raise', photoNote: 'Photo shows dumbbells. On the machine, your upper arms push up through pads.', steps: [
    'Machine: sit with the pads against the outside of your upper arms. Cable: stand side-on to a low cable, light weight.',
    'Raise your arms out to the sides to shoulder height.',
    'Lower slowly.'],
    watch: 'Very light. Lead with your elbows, not your hands.' },
  { m: /seated dumbbell press/, steps: [
    'Sit on a bench with a back support, holding light dumbbells at shoulder height, palms facing each other.',
    'Press up until your arms are nearly straight.',
    'Lower slowly back to shoulder height.'],
    watch: 'Keep the weight light enough that your grip stays relaxed.' },
  { m: /assisted pull up/, steps: [
    'Choose a heavy counterweight; more weight means more help.',
    'Kneel or stand on the platform and hold the parallel (neutral) handles.',
    'Pull your chest toward the handles, driving your elbows down.',
    'Lower slowly until your arms are straight.'],
    watch: 'Neutral handles only, never the underhand grip.' },
  { m: /kneeling cable pulldown/, img: 'Wide-Grip_Lat_Pulldown', photoNote: 'Photo shows the two-arm seated version.', steps: [
    'Kneel in front of a high cable with a single neutral handle.',
    'Pull your elbow down to your side, squeezing your back.',
    'Let it rise slowly. Switch arms.'] },
  { m: /prone y/, steps: [
    'Lie face down on the floor or an incline bench, arms overhead in a Y, thumbs up.',
    'Lift your arms a few centimetres by squeezing your shoulder blades down and back.',
    'Pause, then lower.'], watch: 'No weight needed.' },
  { m: /glute kickback machine/, steps: [
    'Set up with your chest or forearms on the pad and one foot on the platform.',
    'Push the platform back and up by extending your hip, squeezing your glute.',
    'Return slowly. Finish one side, then switch.'],
    watch: 'Move only at the hip, not your lower back.' },
  { m: /donkey kick/, img: 'Glute_Kickback', photoNote: 'Photo shows hands on the floor. Drop to your forearms to keep weight off your wrists and elbows.', steps: [
    'Get on your forearms and knees, back flat.',
    'Keeping the knee bent at 90 degrees, push one foot up toward the ceiling.',
    'Squeeze the glute at the top, lower, and repeat. Switch sides.'] },
  { m: /clamshell/, steps: [
    'Lie on your side with knees bent, a mini band just above your knees, and your head resting on your lower arm.',
    'Keep your feet together and lift your top knee as high as you can without rolling back.',
    'Lower slowly. Switch sides.'] },
  { m: /side lying leg raise/, img: 'Side_Leg_Raises', photoNote: 'Photo shows a standing version. Lying on your side works the same muscle.', steps: [
    'Lie on your side with legs straight and your head resting on your lower arm.',
    'Lift your top leg up, toes pointing forward, then lower slowly.',
    'Switch sides.'] },
  { m: /seated calf/, img: 'Seated_Calf_Raise', steps: [
    'Sit with the pad on your lower thighs and the balls of your feet on the platform.',
    'Lower your heels for a stretch, then push up as high as you can.',
    'Pause, then lower slowly.'] },
  { m: /heel tap/, steps: [
    'Lie on your back with your knees bent at 90 degrees above your hips.',
    'Keeping your lower back gently pressed down, lower one heel to tap the floor.',
    'Bring it back and switch.'] },
  { m: /standing hip flexor/, img: 'Standing_Hip_Flexors', steps: [
    'Stand in a split stance, back heel lifted.',
    'Tuck your tailbone under and squeeze the glute of the back leg.',
    'Shift forward slightly until you feel a stretch at the front of the back hip. Hold, then switch.'] },
  { m: /lying hip flexor/, steps: [
    'Lie on your back near the end of a bench, hug one knee to your chest.',
    'Let the other leg hang off the end of the bench.',
    'Relax and hold. Switch sides.'] },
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

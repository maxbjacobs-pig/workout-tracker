/* How-to guides for the info button. Matched by exercise name, first match wins, so a new plan
   with similar names still finds them. `img` names a folder in guides/ (photos from the public-domain
   Free Exercise DB, github.com/yuhonas/free-exercise-db). Steps are written for this app, with the
   knee in mind: only bend as far as is pain-free. */
window.GUIDES = [
  // Cardio
  { m: /cardio warm up/, img: 'Bicycling_Stationary', photoNote: 'Stationary bike shown. The cross-trainer works the same way: smooth and steady.', steps: [
    'Pick the stationary bike or the cross-trainer.',
    'Minutes 1 to 2: very easy, just getting the legs turning.',
    'Minutes 3 to 5: build to a pace where you’re warm and breathing a bit harder but could still chat.'],
    watch: 'On the bike, set the seat so your knee is only slightly bent at the bottom of the pedal stroke. Too low a seat bends the knee more.' },
  { m: /stationary bike|^bike|bike ride|bike or|cycling/, img: 'Bicycling_Stationary', photoNote: 'Stationary bike shown. Outdoors, choose flat routes.', steps: [
    'Set the seat height: with the pedal at the bottom, your knee should be only slightly bent.',
    'Start easy for 3 to 5 minutes.',
    'Settle into a pace where you can talk but not sing, and hold it.',
    'Ease off for the last 2 to 3 minutes.'],
    watch: 'Keep the resistance moderate. Grinding a heavy gear loads the knee; spinning faster is kinder.' },
  { m: /cross trainer|elliptical/, img: 'Elliptical_Trainer', steps: [
    'Step on and hold the handles lightly.',
    'Start slow, then find a smooth rhythm where you can talk but not sing.',
    'Push and pull with the arms too to share the work.'],
    watch: 'Feet stay flat on the pedals. No impact, so it’s a good choice for the knee.' },
  { m: /swim/, steps: [
    'Any stroke you’re comfortable with. Freestyle or backstroke are easiest on the knee.',
    'Swim a length, rest at the wall if you need, then go again.',
    'Build up the time over the weeks rather than the speed.'],
    watch: 'Go easy on breaststroke kick: the whip of the legs can twist the knee.' },
  { m: /walk/, img: 'Walking_Treadmill', photoNote: 'Treadmill shown. A brisk walk outside is just as good.', steps: [
    'Walk at a pace where you’re breathing harder but can still talk.',
    'Flat ground is kinder to the knee than steep hills or stairs.',
    'Good shoes help.'], watch: 'If the knee aches downhill, shorten your steps.' },
  { m: /rowing/, steps: [
    'Strap your feet in. Start with your knees bent only as far as is comfortable.',
    'Push with the legs first, then lean back slightly, then pull the handle to your lower ribs.',
    'Return in reverse: arms, body, then legs.'],
    watch: 'If the knee doesn’t like the bend at the front, shorten the slide or pick the bike instead.' },
  { m: /march on the spot/, steps: [
    'Stand tall and march on the spot, lifting your knees to a comfortable height.',
    'Swing your arms and build up the pace until you feel warm.'] },

  // Thighs and knee
  { m: /leg extension/, img: 'Leg_Extensions', steps: [
    'Sit with your back against the pad and the roller on the front of your ankles. Line your knee up with the machine’s pivot.',
    'Straighten your legs fully and squeeze your thighs for a second at the top.',
    'Lower slowly, taking about 3 seconds.'],
    watch: 'Start light. If bending the knee all the way back under load hurts, stop the lowering short of that point. Ask your physio which range is safe for your knee.' },
  { m: /band knee extension|terminal knee/, steps: [
    'Loop a resistance band around a post or table leg at knee height, and the other end behind your knee.',
    'Step back until the band is tight, with the knee slightly bent.',
    'Straighten the knee fully by squeezing your thigh, then let it bend slightly again.'],
    watch: 'A small movement. Feel the muscle just above and inside the kneecap working.' },
  { m: /straight leg raise/, steps: [
    'Lie on your back. Bend one knee with the foot flat; keep the other leg straight.',
    'Tighten the thigh of the straight leg, then lift it to the height of the bent knee.',
    'Lower slowly. Keep the thigh tight the whole time.'],
    watch: 'If the knee of the straight leg bends as you lift, tighten the thigh more first.' },
  { m: /leg press/, img: 'Leg_Press', steps: [
    'Sit back into the seat with your feet flat, shoulder-width apart, in the middle of the plate.',
    'Release the safety handles.',
    'Lower the plate slowly only as far as is pain-free. Shallow is fine.',
    'Push back up through your heels without snapping the knees straight.'],
    watch: 'Knees point the same way as your toes. Don’t let your lower back peel off the seat at the bottom.' },
  { m: /wall sit/, steps: [
    'Stand with your back against a wall and walk your feet about 50 cm out.',
    'Slide down the wall until your knees are bent to a comfortable angle. Higher is easier.',
    'Hold for the time shown, then slide back up.'],
    watch: 'Knees stay over your ankles, not past your toes. If the knee aches, go higher.' },
  { m: /box squat|chair squat|bodyweight squat/, img: 'Bodyweight_Squat', photoNote: 'Photo shows a free squat. Have a bench or chair behind you to sit back to.', steps: [
    'Stand in front of a bench or chair, feet shoulder-width apart.',
    'Sit back slowly, as if reaching for the seat with your bum, until you lightly touch it.',
    'Stand back up through your heels.'],
    watch: 'Use a higher seat if the knee doesn’t like the depth. Knees follow your toes.' },
  { m: /step up/, img: 'Dumbbell_Step_Ups', photoNote: 'Photo shows dumbbells and a higher bench. Start with a low step and no weight.', steps: [
    'Stand facing a low step, about 15 to 20 cm high (the bottom stair works).',
    'Put one whole foot on the step and push through it to stand up.',
    'Step back down slowly with the other foot.',
    'Finish all reps, then switch legs.'],
    watch: 'The top leg does the work: don’t push off the bottom foot. Knee stays in line with your toes.' },
  { m: /ball leg curl/, img: 'Ball_Leg_Curl', steps: [
    'Lie on your back with your heels on a gym ball.',
    'Lift your hips into a bridge.',
    'Roll the ball in toward you by bending your knees, then roll it back out.'], watch: 'Keep the hips up the whole time.' },

  { m: /seated leg curl/, img: 'Seated_Leg_Curl', steps: [
    'Sit with the back of your ankles on the roller and the thigh pad snug.',
    'Curl your heels down and back under the seat.',
    'Return slowly.'], watch: 'Smooth, no jerking.' },
  { m: /lying leg curl|leg curl/, img: 'Lying_Leg_Curls', steps: [
    'Lie face down with the roller just above your heels.',
    'Curl your heels toward your bum.',
    'Lower slowly.'], watch: 'Hips stay pressed into the bench.' },
  // Glutes
  { m: /single leg glute bridge/, img: 'Single_Leg_Glute_Bridge', steps: [
    'Lie on your back, one knee bent with the foot flat, the other leg straight.',
    'Push through the bent leg’s heel and lift your hips.',
    'Squeeze for 2 seconds, lower slowly. Finish all reps, then switch.'] },
  { m: /hip thrust/, img: 'Barbell_Hip_Thrust', photoNote: 'Photo shows a barbell. The machine works the same way with a pad.', steps: [
    'Upper back on the bench or pad, feet flat, knees bent.',
    'Push through your heels and lift your hips until your body is flat from shoulders to knees.',
    'Squeeze for a second at the top, then lower.'] },
  { m: /glute bridge/, img: 'Butt_Lift_Bridge', steps: [
    'Lie on your back, knees bent, feet flat and hip-width apart.',
    'Push through your heels and lift your hips until your body is straight from shoulders to knees.',
    'Squeeze your glutes at the top for a second, then lower slowly.'] },
  { m: /leg swing/, steps: [
    'Stand side-on to a wall with one hand on it.',
    'Swing the outside leg forward and back in a relaxed, easy arc.',
    'Finish, then turn around for the other leg.'], watch: 'Start small and let the swing grow. No forcing.' },

  // Upper body
  { m: /chest press/, img: 'Leverage_Chest_Press', steps: [
    'Set the seat so the handles line up with the middle of your chest.',
    'Push the handles forward until your arms are nearly straight.',
    'Return slowly.'], watch: 'Shoulders stay down and back against the pad.' },
  { m: /pec deck|fly/, img: 'Butterfly', steps: [
    'Sit with your back flat against the pad, arms out to the sides on the pads or handles.',
    'Bring your arms together in front of your chest.',
    'Open back out slowly.'] },
  { m: /incline push up|push up/, img: 'Incline_Push-Up', photoNote: 'Photo shows a bench. A sturdy table or kitchen bench works too; higher is easier.', steps: [
    'Hands on the edge of a bench or table, a little wider than your shoulders.',
    'Walk your feet back until your body is in a straight line.',
    'Lower your chest to the edge, then push back up.'], watch: 'Body stays straight like a plank, no sagging hips.' },
  { m: /floor press/, steps: [
    'Lie on the floor with knees bent, a light dumbbell in each hand above your chest.',
    'Lower until your upper arms touch the floor.',
    'Press back up.'] },
  { m: /shoulder press|dumbbell press/, img: 'Leverage_Shoulder_Press', steps: [
    'Set the seat so the handles start at about shoulder height.',
    'Press up until your arms are nearly straight.',
    'Lower slowly.'], watch: 'Don’t arch your lower back. Ribs down.' },
  { m: /lateral raise/, img: 'Side_Lateral_Raise', steps: [
    'Arms by your sides with light weights or on the machine pads.',
    'Raise your arms out to the sides to shoulder height.',
    'Lower slowly.'], watch: 'Light weight; lead with the elbows.' },
  { m: /pulldown/, img: 'Wide-Grip_Lat_Pulldown', steps: [
    'Sit with your thighs under the pad and take the bar a little wider than your shoulders.',
    'Pull the bar to the top of your chest by driving your elbows down.',
    'Let it go back up slowly.'], watch: 'Lean back only slightly. Don’t yank.' },
  { m: /chest supported|machine row/, img: 'Leverage_Iso_Row', steps: [
    'Chest against the pad, take the handles.',
    'Row by driving your elbows back and squeezing your shoulder blades.',
    'Return slowly.'] },
  { m: /band row/, steps: [
    'Loop a band around a post or a solid door handle at chest height.',
    'Hold an end in each hand and step back until it’s tight.',
    'Row your hands to your ribs, squeezing your shoulder blades together, then return slowly.'] },
  { m: /row/, img: 'Seated_Cable_Rows', steps: [
    'Sit with your feet on the plate and knees slightly bent.',
    'Sit tall and pull the handle to your lower ribs, squeezing your shoulder blades together.',
    'Let it go forward slowly.'], watch: 'Pull with your back, not by leaning way back.' },

  // Core and back
  { m: /side plank/, img: 'Side_Bridge', steps: [
    'Lie on your side, elbow under your shoulder, knees bent behind you.',
    'Lift your hips until your body is straight from head to knees.',
    'Hold, then switch sides.'] },
  { m: /plank/, img: 'Plank', steps: [
    'Rest on your forearms with elbows under your shoulders.',
    'Step your feet back so your body is straight from head to heels. Knees down makes it easier.',
    'Squeeze your glutes and brace your stomach. Hold.'], watch: 'Don’t let your hips sag or pike up.' },
  { m: /dead bug/, img: 'Dead_Bug', steps: [
    'Lie on your back, arms pointing at the ceiling, knees bent at 90° above your hips.',
    'Press your lower back into the floor.',
    'Slowly lower one arm overhead and the opposite leg toward the floor, then return. Switch sides.'], watch: 'If your lower back lifts, don’t go as far.' },
  { m: /reverse crunch|crunch/, img: 'Reverse_Crunch', steps: [
    'Lie on your back, knees bent and lifted.',
    'Curl your hips off the floor, bringing your knees toward your chest.',
    'Lower slowly.'] },
  { m: /superman/, img: 'Superman', steps: [
    'Lie face down with arms overhead.',
    'Lift your arms, chest and legs a few centimetres off the floor.',
    'Hold for a second, then lower.'], watch: 'Small lift. Don’t crank your neck up.' },

  // Stretches
  { m: /quad stretch/, img: 'Quad_Stretch', steps: [
    'Stand with one hand on a wall.',
    'Bend one knee and hold the ankle behind you (or use a towel round the foot if you can’t reach).',
    'Gently pull the heel toward your bum until you feel a stretch at the front of the thigh. Hold.'],
    watch: 'On the operated knee, only go as far as is comfortable. A towel takes the strain off.' },
  { m: /hamstring stretch/, img: 'Hamstring_Stretch', steps: [
    'Sit or lie with one leg straight.',
    'Reach toward your toes, or loop a towel round your foot and pull gently.',
    'Hold where you feel a stretch at the back of the thigh.'] },
  { m: /calf stretch/, img: 'Calf_Stretch_Hands_Against_Wall', steps: [
    'Hands on a wall, one foot forward and one back.',
    'Keep the back leg straight and heel down, and lean in until you feel the calf stretch.',
    'Hold, then switch.'] },
  { m: /glute stretch|figure 4/, img: 'Seated_Glute', steps: [
    'Sit on a chair and cross one ankle over the other knee.',
    'Lean forward with a straight back until you feel a stretch in the bum.',
    'Hold, then switch.'] },
  { m: /stretch/, steps: ['Ease into the stretch until you feel a gentle pull, not pain.', 'Breathe slowly and hold for the time shown.'] }
];

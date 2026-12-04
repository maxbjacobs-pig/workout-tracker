/* Food tab content and the research facts that pop up when a workout is finished.
   Facts come from the research summary for this app ("Weight loss research for James", Dec 2026);
   each carries a short source so it can be checked. */
window.FOOD_RULES = [
  { t: 'Drink water, not calories', d: 'No soft drinks, energy drinks or sweet coffees. Black coffee, tea, water or diet drinks are fine.' },
  { t: 'Real food over packaged food', d: 'Pack lunch most days instead of the bakery, servo or takeaway.' },
  { t: 'Protein at every meal', d: 'One to two palms of meat, fish, eggs, Greek yoghurt or beans.' },
  { t: 'Half the plate veg', d: 'Then a quarter protein and a quarter carbs: one cupped hand of rice, pasta or potato, two on heavy work days.' },
  { t: 'Kitchen closes after dinner', d: 'No snacking late at night.' },
  { t: 'Beers for the weekend', d: 'And decide how many before the first one.' }
];

window.MEALS = [
  { title: 'Breakfast', items: [
    { name: 'Eggs on toast', how: '3 scrambled or fried eggs on 1–2 slices of wholegrain toast, with a tomato or a handful of spinach.' },
    { name: 'Overnight oats', how: 'In a jar: ½ cup oats, 1 cup milk, a scoop of protein powder or a big spoon of Greek yoghurt, and berries. Make 3 on Sunday night, grab one on the way out.' },
    { name: 'Yoghurt bowl', how: 'Big bowl of Greek yoghurt, a banana or berries, and a small handful of muesli or nuts.' }] },
  { title: 'Lunch (packs into a lunchbox)', items: [
    { name: 'Chicken wraps', how: 'Shred a supermarket roast chicken. Two wholegrain wraps with chicken, lettuce, tomato and a spoon of hummus.' },
    { name: 'Last night’s dinner', how: 'Cook double at dinner and pack the leftovers. The easiest healthy lunch there is.' },
    { name: 'Tuna rice bowl', how: 'A tin of tuna, a microwave brown rice cup, a tin of corn and beans (drained) and some salad leaves.' }] },
  { title: 'Dinner', items: [
    { name: 'Stir-fry', how: 'Strips of chicken or lean beef, a bag of frozen stir-fry veg, a splash of soy and garlic, over a cupped hand of rice.' },
    { name: 'Spag bol, loaded', how: 'Lean mince with a grated carrot and zucchini stirred in, a tin of tomatoes, over wholemeal pasta. Makes lunches too.' },
    { name: 'Tray bake', how: 'Chicken thighs, chopped potato, broccoli and capsicum on one tray with oil and salt. 40 minutes at 200°C.' }] },
  { title: 'Snacks', items: [
    { name: 'Boiled eggs', how: 'Boil 6 on Sunday. Two is a solid snack.' },
    { name: 'Fruit and nuts', how: 'An apple or banana and a small handful of nuts (about what fits in a cupped palm).' },
    { name: 'Jerky or a yoghurt tub', how: 'Beef jerky, a cheese stick or a protein yoghurt from the servo instead of a pie or sausage roll.' }] }
];

// Pop-ups after a finished workout. `k` says when a fact fits best: 'cardio', 'strength', or any.
window.FACTS = [
  { k: 'cardio', t: 'Every extra 30 minutes of cardio a week took about half a centimetre off the waist, across 116 trials.', s: 'Jayedi 2024, JAMA Network Open' },
  { k: 'cardio', t: '150 minutes of cardio a week took about 2.8 kg and 2% body fat off, on average.', s: 'Jayedi 2024, JAMA Network Open' },
  { k: 'cardio', t: '300 minutes of moderate cardio a week took about 4 cm off the waist.', s: 'Jayedi 2024, JAMA Network Open' },
  { k: 'cardio', t: 'Walking counts. Light, moderate and hard cardio lost weight at about the same rate per minute.', s: 'Jayedi 2024, JAMA Network Open' },
  { k: 'cardio', t: 'Cardio burns more fat than weights alone: about 1 kg more fat lost over 10+ weeks.', s: 'Lafontant 2025, JISSN' },
  { k: 'strength', t: 'Weights keep your muscle while the fat comes off. People who lifted kept the most lean mass.', s: 'Lafontant 2025, JISSN' },
  { k: 'strength', t: 'Cardio plus weights burned just as much fat as cardio alone, so adding weights costs nothing.', s: 'Lafontant 2025, JISSN' },
  { k: 'strength', t: 'Twice a week for every major muscle is the official strength guideline. Sticking with it beats a fancy program.', s: 'ACSM 2026 position stand' },
  { k: 'strength', t: 'You don’t need to train to failure. Leaving a rep or two in the tank works just as well for most people.', s: 'ACSM 2026 position stand' },
  { k: 'strength', t: 'In a trial of people with meniscus tears, 12 weeks of exercise did as well as keyhole surgery and built thigh strength.', s: 'Kise 2016, BMJ' },
  { t: 'Every 1 kg you lose takes about 4 kg of force off your knee with each step.', s: 'Messier 2005' },
  { t: 'Lose 5 kg and that’s about 20 kg less load on the knee every step you take.', s: 'Messier 2005' },
  { t: 'A physical job isn’t the same as exercise. Exercise in your own time was linked to about 20% lower death rates; heavy work wasn’t.', s: 'Coenen 2024, BJSM' },
  { t: 'On an ultra-processed diet, people ate about 500 extra calories a day without noticing and gained 0.9 kg in 2 weeks.', s: 'Hall 2019, Cell Metabolism' },
  { t: 'People eating mostly minimally processed food lost twice the weight of those eating ultra-processed food: 2.1% vs 1.0% in 8 weeks.', s: 'Dicken 2025, Nature Medicine' },
  { t: 'High-protein diets lost about 0.9 kg more fat and kept about 0.4 kg more muscle.', s: 'Wycherley 2012, AJCN' },
  { t: 'Protein is the most filling thing you can eat. Have some at every meal.', s: 'Wycherley 2012, AJCN' },
  { t: 'Bigger portions make people eat more without feeling any fuller. Serve less, and wait 10 minutes before seconds.', s: 'Rolls 2002' },
  { t: 'Fast eaters were about twice as likely to be obese. Put the fork down between bites.', s: 'Ohkuma 2015' },
  { t: 'A drinking session led to about 260 extra calories, including about 80 from extra food.', s: 'Kwok 2019' },
  { t: 'Soft drinks and energy drinks are linked to weight gain. Liquid calories don’t fill you up.', s: 'Malik 2013' },
  { t: 'Breakfast is optional. Breakfast skippers didn’t gain more weight in the trials.', s: 'Sievert 2019, BMJ' },
  { t: 'Eating within an 8–10 hour window lost about 2.8 kg more than usual eating, mainly because people ate less. “Kitchen closes after dinner” does the same job.', s: 'Nutrition Reviews 2026' },
  { t: 'People who slept about an hour longer ate about 270 fewer calories a day.', s: 'Tasali 2022, JAMA Internal Medicine' },
  { t: 'Eating 25–29 g of fibre a day is linked to better health and a lower body weight. Veg, beans, oats and fruit all count.', s: 'Reynolds 2019, Lancet' },
  { t: 'Food changes do more for weight than exercise. Exercise keeps the muscle and the heart strong while the food does the losing.', s: 'Jayedi 2024; Lafontant 2025' }
];

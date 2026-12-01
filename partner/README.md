# My Training (partner app)

A simple plan-following workout app, separate from the main tracker (own data, own home-screen icon).

- Shows today's day from the plan: warm-up checklist, main exercises, finisher checklist, and the day's tip.
- Each main exercise has a recommended weight (or reps, or hold time). Starting weights are guesses and can be changed on the day or in Plan.
- After each exercise: Too easy / Just right / Too hard.
  - Weighted: too easy adds 2 reps until the top of the rep range (or 2 above a fixed number), then one weight step and reps back to the bottom. Too hard drops one weight step. Just right keeps it.
  - Bodyweight: ±2 reps. Holds: ±5 seconds.
- Exercise notes from the plan stay visible; notes about the elbow, grip, wrist or lower back are highlighted.
- An info button on every exercise opens a how-to: start and end photos, steps, and what to watch for, plus a link to a YouTube demo search. Guides are matched by name in `guides.js`, so similar names in a new plan still find them. Photos are from the public-domain [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (Unlicense) and are cached for offline use.
- Upload a new plan (.html file in the same format, with a `days` array) from the Plan tab. Weights carry over by exercise name. The file is read as data, never run.
- History is a month calendar: green = a workout was saved that day (even a partial one), red = a past training day with nothing saved, blue = a planned rest day (a plan day whose theme says Rest, matched by weekday name). Days before the app was first opened stay blank. Tap a day for details; a missed day can be marked as done.
- Weight steps are 1 kg for every exercise (Max's call); each exercise's step can still be changed under Plan.
- Every training day starts with a 10-minute treadmill or stair climber warm-up (not on rest days; never rowing or other grip-loading cardio). A plan warm-up that is only easy walking/biking is replaced by it.
- "Can't do this one? Swap it" on each main exercise lists alternatives from `alternatives.js` that work the same muscles and avoid golfer's-elbow triggers (no curls, no underhand pulling, no heavy gripping). Swap for today only or every time.
- "At the gym / At home" switch on each training day (not rest days). At home, that day's own bodyweight workout replaces it: no gym equipment, just the floor, a wall, a sofa or chair and a stair, and still elbow-safe (no gripping, push-ups only on a raised surface). Each day's home version matches that day's focus, so Monday at home differs from Wednesday at home. They're in `home-plan.js`; a new plan gets one picked per day by theme, preferring a different one for each day. Home exercises have their own targets and ratings (separate from the gym weights), and home sessions save to History marked "At home". Each home version can be edited under Plan (open "At home" under a day, then Edit home version), or reset to the suggestion.
- Data stays on the phone (localStorage). Save/restore a JSON backup from the Plan tab.

To change the built-in starting plan, regenerate `default-plan.js` from a plan file with `plan-parse.js`.
When you change a file, bump `VERSION` in `sw.js`.

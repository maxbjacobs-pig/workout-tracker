# My Training (partner app)

A simple plan-following workout app, separate from the main tracker (own data, own home-screen icon).

- Shows today's day from the plan: warm-up checklist, main exercises, finisher checklist, and the day's tip.
- Each main exercise has a recommended weight (or reps, or hold time). Starting weights are guesses and can be changed on the day or in Plan.
- After each exercise: Too easy / Just right / Too hard.
  - Weighted: too easy adds 2 reps until the top of the rep range (or 2 above a fixed number), then one weight step and reps back to the bottom. Too hard drops one weight step. Just right keeps it.
  - Bodyweight: ±2 reps. Holds: ±5 seconds.
- Exercise notes from the plan stay visible; notes about the elbow, grip, wrist or lower back are highlighted.
- Upload a new plan (.html file in the same format, with a `days` array) from the Plan tab. Weights carry over by exercise name. The file is read as data, never run.
- Data stays on the phone (localStorage). Save/restore a JSON backup from the Plan tab.

To change the built-in starting plan, regenerate `default-plan.js` from a plan file with `plan-parse.js`.
When you change a file, bump `VERSION` in `sw.js`.

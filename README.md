# Workout tracker

A personal, offline gym logger built as an installable web app (PWA) for Chrome on Android.

- Log sets (kg, reps, RPE, warm-up flag, notes) with last session's numbers pre-filled.
- Every set shows the matching set from last time and a badge for how it compares.
- Weight-first overload hint: add the exercise's step only when last time stayed inside the rep range at RPE 8.5 or easier.
- Supersets, circuits, either/or exercises, timed holds, per-side sets, finishers and a mobility checklist.
- The 5 gym sessions (Gym 1 to 5, plan v2) ship as editable templates (Plan tab). Phones set up with the older 4-session plan get a one-time "Update plan" offer that replaces only the templates, keeps every logged workout, and can be undone from the Plan tab.
- Weekly sets per muscle (Monday to Sunday, secondary muscles count half), tracking only.
- Exercise library, history, personal records, progress chart, bodyweight log, occasional runs.
- Data stays on the phone (IndexedDB). Export JSON/CSV from More; restore from a JSON backup.

## Run locally

Any static file server works, e.g. `python3 -m http.server` in this folder, then open http://localhost:8000.

## Deploy

It is plain static files with no build step: host the folder on any HTTPS static host (GitHub Pages works).
When you change a file, bump `VERSION` in `sw.js` so installed copies pick up the update.

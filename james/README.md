# Dunbo to Rambo (James's app)

A simple plan-following workout and food-tips app for James, built from Jamie's app in `../partner` (own data, own home-screen icon, own offline cache).

- **Today:** the day's plan. Two strength days (Monday, Thursday) and two low-impact cardio days (Wednesday, Saturday); the rest are rest days with an optional walk. Strength days start with 5 minutes on the bike or cross-trainer.
- **Knee-friendly:** James has had two operations on one knee. Thigh strengthening (leg press, leg extension, wall sit, band knee extension, box squat, low step-ups, leg curls) with pain-free range, no running or jumping. Notes mentioning the knee or pain are highlighted. The plan's disclaimer says to get physio or surgeon clearance first.
- **Light starting weights** (leg press 30 kg, leg extension 10 kg, leg curl 15 kg). Too easy / Just right / Too hard adjusts next time: reps first, then 1 kg.
- **Swaps** (`alternatives.js`) and **home versions** (`home-plan.js`) are knee-friendly too.
- **Food tab** (`food.js`): six no-counting habits, the plate rule, and 3 easy ideas each for breakfast, lunch, dinner and snacks.
- **Finish pop-up:** a fact from the research (`FACTS` in `food.js`, 26 facts with sources). Cardio days get cardio facts, strength days strength facts, and none repeat until all have been shown.
- **History:** the same month calendar as Jamie's app. Green = workout saved, red = missed training day, blue = rest day.
- Data stays on the phone (localStorage, key `dunbo-to-rambo-v1`). Save/restore a JSON backup from the Plan tab.

The research behind the plan and facts: "Weight loss research for James" (Claude doc, Dec 2026).
Photos are from the public-domain [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (Unlicense).
When you change a file, bump `VERSION` in `sw.js`.

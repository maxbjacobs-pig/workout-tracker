/* My Training: a simple plan-following workout app.
   Each main exercise has a recommended weight (or reps / hold time). After it, one tap says
   "too easy", "just right" or "too hard", and next time's target changes by itself.
   Everything is stored on the phone (localStorage). */
(function () {
  'use strict';
  const KEY = 'my-training-v1';
  const $view = document.getElementById('view');
  const P = window.PlanParse;

  // ---------- storage ----------
  let db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
    if (!db || !db.plan) db = { plan: null, ex: {}, sessions: [], active: null };
    db.ex = db.ex || {}; db.sessions = db.sessions || [];
    if (!db.startDate) db.startDate = today();
    if (!(db.v >= 2)) { for (const e of Object.values(db.ex)) e.step = 1; db.v = 2; }  // weight steps are 1 kg (Max, 30 Nov 2026)
    db.swaps = db.swaps || {};
    if (!db.plan) setPlan(window.DEFAULT_PLAN);
    ensureHome();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('Couldn’t save on this phone. Is storage full?'); } }

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const keyOf = name => String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const kOf = it => it.key || keyOf(it.name);  // home exercises carry their own key so they never share a gym exercise's weight
  const fmtKg = n => (Math.round(n * 100) / 100).toString();
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const niceDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
  const tipHtml = s => esc(String(s || '').replace(/<(?!\/?strong>)[^>]*>/g, '')).replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');
  const careRe = /elbow|grip|wrist|forearm|physio|tendon|lumbar|arch|straps?\b/i;
  function cheer() {  // finish-workout pop-up; falls back to a toast where <dialog> isn't supported
    const d = document.getElementById('cheer');
    if (!d || typeof d.showModal !== 'function') { toast('Saved. Work it girl! Don’t forget your protein shake.'); return; }
    if (!d.open) d.showModal();
  }
  document.getElementById('cheer')?.addEventListener('click', ev => { if (ev.target === ev.currentTarget) ev.currentTarget.close(); });  // tap outside to close
  let toastTimer;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600); }

  // ---------- exercise defaults (starting guesses, all editable) ----------
  const BODYWEIGHT = /\b(dead bug|bird dog|crunch|plank|band|banded|bodyweight|march|stretch|walk|push ?ups?|glute bridge|single leg|cat cow|child s pose|foam|heel taps?|prone y|clamshell|side lying|donkey|stability ball|box squat)\b/;
  const GUESSES = [
    [/bodyweight|assisted|back extension/, null], [/hip thrust machine/, 30, 1, 'machine'], [/smith machine bench/, 15, 1, 'bar'], [/smith/, 20, 1, 'bar'],
    [/leg press calf/, 40, 1, 'machine'], [/leg press/, 40, 1, 'machine'], [/reverse pec deck/, 10, 1, 'machine'], [/pec deck/, 15, 1, 'machine'],
    [/lateral raise/, 3, 1, 'machine'], [/floor press|seated dumbbell press/, 4, 1, 'db'], [/kneeling cable pulldown/, 10, 1, 'cable'],
    [/single leg hip thrust/, null],
    [/hip thrust/, 30, 1, 'bar'], [/romanian deadlift|rdl/, 10, 1, 'db'], [/bulgarian|split squat/, 6, 1, 'db'],
    [/pull through/, 15, 1, 'cable'], [/leg curl/, 20, 1, 'machine'], [/chest press/, 15, 1, 'machine'],
    [/row/, 20, 1, 'cable'], [/shoulder press/, 10, 1, 'machine'], [/pulldown/, 25, 1, 'cable'],
    [/face pull/, 7.5, 1, 'cable'], [/goblet/, 10, 1, 'db'], [/lunge/, 6, 1, 'db'], [/kickback/, 5, 1, 'cable'],
    [/abduction|adduction/, 25, 1, 'machine'], [/step up/, 4, 1, 'db'], [/trap bar|sumo|deadlift/, 40, 1, 'bar'],
    [/calf raise/, 20, 1, 'machine'], [/kettlebell|swing/, 8, 1, 'kb'], [/squat to row/, 15, 1, 'cable'],
    [/dumbbell|\bdb\b/, 6, 1, 'db'], [/barbell|squat/, 20, 1, 'bar'], [/cable|machine|press/, 15, 1, 'machine']
  ];
  function kindFor(it) {
    const s = P.parseSets(it.sets);
    if (!s.lo || s.unit === 'min') return { kind: 'check', s };
    if (s.unit === 's') return { kind: 'time', s };
    const k = keyOf(it.name);
    for (const g of GUESSES) if (g[0].test(k)) return g[1] == null ? { kind: 'reps', s } : { kind: 'weight', s, w: g[1], step: g[2], equip: g[3] };
    if (BODYWEIGHT.test(k)) return { kind: 'reps', s };
    return { kind: 'weight', s, w: 10, step: 1, equip: '' };
  }
  // Main-section exercises that can be rated get a stored target.
  function ensureEx(it, keepOld) {
    const k = kOf(it), f = kindFor(it);
    if (f.kind === 'check') return null;
    if (it.home && f.kind === 'weight') f.kind = 'reps';  // home versions are bodyweight
    const old = db.ex[k];
    if (old && keepOld) {
      old.name = it.name;
      if (old.planSets !== it.sets) {  // the plan changed this exercise's sets: follow the new numbers, keep the weight
        old.sets = f.s.sets; old.lo = f.s.lo; old.hi = f.s.hi;
        if (old.kind === 'time') old.secs = f.s.lo; else old.reps = f.s.lo;
        old.planSets = it.sets; old.kind = old.kind === 'weight' && f.kind !== 'time' ? 'weight' : f.kind;
      }
      return old;
    }
    return (db.ex[k] = {
      name: it.name, kind: f.kind, planSets: it.sets, sets: f.s.sets, lo: f.s.lo, hi: f.s.hi,
      reps: f.kind === 'time' ? null : f.s.lo, secs: f.kind === 'time' ? f.s.lo : null,
      weight: f.kind === 'weight' ? f.w : null, step: f.step || 1, equip: f.equip || '', guess: f.kind === 'weight'
    });
  }
  function setPlan(plan) {
    db.plan = Object.assign({ importedAt: today() }, plan);
    for (const d of plan.days) for (const it of d.main) ensureEx(it, true);
    ensureHome();
  }

  // ---------- home / bodyweight versions ----------
  // Every training day has its own home workout (home-plan.js), stored per day in db.home so it can be edited.
  // A day's home version follows the plan: a new plan with a different theme that day gets a fresh pick,
  // unless the home version was edited by hand.
  const LIB = () => window.HOME_LIBRARY || [];
  const clone = o => JSON.parse(JSON.stringify(o));
  const homeItem = it => Object.assign({}, it, { key: keyOf('home ' + it.name), home: true });
  function suggestHome(days) {  // one library workout per training day, different ones where possible
    const used = new Set();
    return days.map(d => {
      if (isRestDay(d)) return null;
      const t = keyOf(d.theme + ' ' + d.day);
      let best = null, bestScore = -1;
      for (const L of LIB()) {
        let sc = keyOf(L.forTheme) === keyOf(d.theme) ? 100 : L.tags.filter(g => t.includes(g)).length;
        if (used.has(L.id)) sc -= 50;
        if (sc > bestScore) { best = L; bestScore = sc; }
      }
      if (bestScore <= 0 && bestScore > -50) best = LIB().find(L => L.id === 'full') || best;
      if (best) used.add(best.id);
      return best;
    });
  }
  const fromLib = (L, d) => ({ forTheme: d.theme, src: L.id, edited: false, theme: L.theme, tip: L.tip, total: L.total, warmup: clone(L.warmup), main: clone(L.main), finisher: clone(L.finisher) });
  function ensureHome() {
    db.home = db.home || {};
    if (!db.plan) return;
    const sug = suggestHome(db.plan.days);
    db.plan.days.forEach((d, i) => {
      const k = keyOf(d.day), h = db.home[k];
      if (sug[i] && (!h || (!h.edited && h.forTheme !== d.theme))) db.home[k] = fromLib(sug[i], d);
      if (db.home[k]) for (const it of db.home[k].main) ensureEx(homeItem(it), true);
    });
  }
  const homeOf = d => (!isRestDay(d) && db.home && db.home[keyOf(d.day)]) || null;
  // The day as it's shown today: the plan day, or its home version when she's switched to home.
  function dayView(i, st) {
    const d = db.plan.days[i], h = st && modeOf(st) === 'home' ? homeOf(d) : null;
    if (!h) return d;
    return { day: d.day, theme: h.theme, tip: h.tip, total: h.total, warmup: h.warmup, main: h.main.map(homeItem), finisher: h.finisher, home: true };
  }

  // ---------- the rating rule ----------
  // Too easy: 2 more reps, or once past the top of the rep range, one weight step up and reps back to the bottom.
  // Just right: same again. Too hard: one weight step down, reps back to the bottom of the range.
  // Bodyweight: ±2 reps. Holds: ±5 seconds.
  function topOf(e) { return e.hi || e.lo + 2; }
  function nextTarget(e, used, rating) {
    const n = { weight: used.weight, reps: used.reps, secs: used.secs };
    if (rating === 'right') return n;
    const up = rating === 'easy';
    if (e.kind === 'weight') {
      if (up) { if (used.reps + 2 <= topOf(e)) n.reps = used.reps + 2; else { n.weight = used.weight + e.step; n.reps = e.lo; } }
      else if (used.weight - e.step > 0) { n.weight = used.weight - e.step; n.reps = e.lo; }
      else n.reps = Math.max(4, used.reps - 2);
    } else if (e.kind === 'reps') n.reps = up ? used.reps + 2 : Math.max(4, used.reps - 2);
    else n.secs = up ? used.secs + 5 : Math.max(10, used.secs - 5);
    return n;
  }
  const targetText = (e, t) => e.kind === 'weight' ? `${fmtKg(t.weight)} kg × ${t.reps}` : e.kind === 'reps' ? `${t.reps} reps` : `${t.secs}s`;
  const photoSrc = path => (window.GUIDE_PHOTOS || {})[path] || path;  // the single-file trial embeds the photos
  const guideFor = name => (window.GUIDES || []).find(g => g.m.test(keyOf(name)));
  const infoBtn = name => `<a class="info" href="#/how/${encodeURIComponent(name)}" aria-label="How to do ${esc(name)}">i</a>`;
  const RATE = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' };
  const perSide = it => /\beach\b/i.test(it.sets) ? (/side/i.test(it.sets) ? ' each side' : ' each') : '';
  const unitNote = e => e.equip === 'db' ? 'per dumbbell' : e.equip === 'kb' ? 'kettlebell' : e.equip === 'bar' ? 'total on the bar' : '';

  // ---------- cardio warm-up and swaps ----------
  // Every training day starts with 10 minutes on the treadmill or stair climber (never the rower, which loads the grip).
  const CARDIO = { name: 'Cardio warm-up: treadmill or stair climber', note: 'Easy to moderate pace. Not the rowing machine, ski erg or arm bike, which load the grip and elbow.', sets: '10 min' };
  const pureCardio = /^(easy |light )?(walk|bike|cardio|treadmill)( or (walk|bike))?$/i;
  function warmupFor(d) { return d.home || isRestDay(d) ? d.warmup : [CARDIO].concat(d.warmup.filter(it => !pureCardio.test(it.name.trim()))); }
  function altsFor(name) { return (window.ALTS || []).find(a => a.m.test(keyOf(name))) || null; }
  function swapFor(k, st) {
    if (st && st.swaps && Object.prototype.hasOwnProperty.call(st.swaps, k)) return st.swaps[k];
    return db.swaps[k] || null;
  }
  // The day's main list with any swaps applied. A swapped item keeps the plan's sets and remembers the original.
  function effMain(d, st) {
    if (d.home) return d.main;
    return d.main.map(it => { const a = swapFor(keyOf(it.name), st); return a ? { name: a.name, note: a.why, sets: it.sets, orig: it.name, origNote: it.note } : it; });
  }

  // ---------- cardio days ----------
  // Any day can be Gym (the plan), At home (the day's home version) or Cardio. Cardio logs a type, distance and time.
  const CTYPES = {
    run: { label: 'Running', unit: 'km', ph: 'e.g. 5' },
    swim: { label: 'Swimming', unit: 'm', ph: 'e.g. 1000' },
    hike: { label: 'Hiking', unit: 'km', ph: 'e.g. 8' },
    cycle: { label: 'Cycling', unit: 'km', ph: 'e.g. 20' },
    incline: { label: 'Incline walk', unit: 'km', ph: 'e.g. 3' },
    tennis: { label: 'Tennis', unit: '', noDist: true }  // time only: distance doesn't mean much on a court
  };
  const modeOf = st => (st && st.mode) || (st && st.home ? 'home' : 'gym');
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return n > 0 ? n : null; };
  function parseMins(v) {  // "45" = 45 min, "1:15" = 1 h 15 min, "1h 15" works too
    const t = String(v == null ? '' : v).trim().toLowerCase();
    const m = t.match(/^(\d+)\s*(?::|h)\s*(\d{1,2})?\s*(?:m|min)?$/);
    if (m) { const n = +m[1] * 60 + +(m[2] || 0); return n > 0 ? n : null; }
    return num(t.replace(/\s*(m|min|mins|minutes)$/, ''));
  }
  const distOf = c => (CTYPES[c.type] || {}).noDist ? null : num(c.dist);
  const cardioFilled = c => !!c && (distOf(c) != null || parseMins(c.time) != null);
  const fmtMins = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; };
  const mmss = x => { const t = Math.round(x * 60); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  function paceText(type, dist, mins) {
    if (!dist || !mins) return '';
    if (type === 'cycle') return `${Math.round(dist / (mins / 60) * 10) / 10} km/h`;
    if (type === 'swim') return `${mmss(mins / (dist / 100))} per 100 m`;
    return `${mmss(mins / dist)} per km`;
  }
  const cardioLine = c => [c.dist ? `${fmtKg(c.dist)} ${c.unit}` : '', c.mins ? fmtMins(c.mins) : '', c.incline ? `${fmtKg(c.incline)}% incline` : '', paceText(c.type, c.dist, c.mins)].filter(Boolean).join(' · ');
  function cardioPanel(st) {
    const c = st.cardio = st.cardio || { type: 'run', dist: '', time: '', rating: null };
    const T = CTYPES[c.type] || CTYPES.run;
    const last = db.sessions.find(s => s.cardio && s.cardio.type === c.type);
    const pace = paceText(c.type, distOf(c), parseMins(c.time));
    return `<div class="ctypes" role="group" aria-label="Type of cardio">${Object.entries(CTYPES).map(([k, t]) =>
        `<button class="ctb${k === c.type ? ' on' : ''}" data-act="ctype" data-t="${k}" aria-pressed="${k === c.type}">${t.label}</button>`).join('')}</div>
      <article class="card cardio${c.rating ? ' rated r-' + c.rating : ''}">
        <div class="cfields${T.noDist ? ' one' : ''}">
          ${T.noDist ? '' : `<label>Distance<span class="unitin"><input inputmode="decimal" data-act="cdist" value="${esc(c.dist)}" placeholder="${T.ph}" aria-label="Distance in ${T.unit === 'm' ? 'metres' : 'kilometres'}"><span>${T.unit}</span></span></label>`}
          <label>Time<span class="unitin"><input inputmode="text" data-act="ctime" value="${esc(c.time)}" placeholder="e.g. 45" aria-label="Time in minutes, or hours:minutes"><span>min</span></span></label>
        </div>
        ${c.type === 'incline' ? `<div class="cfields one"><label>Incline (optional)<span class="unitin"><input inputmode="decimal" data-act="cincl" value="${esc(c.incline || '')}" placeholder="e.g. 10" aria-label="Treadmill incline in percent"><span>%</span></span></label></div>` : ''}
        <p class="muted small sub">Time in minutes, or hours:minutes like 1:30.</p>
        <p class="next" id="cpace"${pace ? '' : ' hidden'}>Pace: <b>${esc(pace)}</b></p>
        ${last ? `<p class="muted small">Last ${esc(T.label.toLowerCase())}: ${esc(cardioLine(last.cardio) || 'no numbers')} on ${esc(niceDate(last.date))}</p>` : ''}
        <p class="ask">How was it?</p>
        <div class="rate" role="group" aria-label="Rate this session">
          ${Object.entries(RATE).map(([r, label]) => `<button class="rb ${r}${c.rating === r ? ' on' : ''}" data-act="crate" data-r="${r}" aria-pressed="${c.rating === r}">${label}</button>`).join('')}
        </div>
      </article>`;
  }

  // ---------- today's session ----------
  function dayIndexForToday() {
    const days = db.plan.days, wd = new Date().toLocaleDateString('en-AU', { weekday: 'long' }).toLowerCase();
    const i = days.findIndex(d => d.day.toLowerCase().startsWith(wd));
    if (i >= 0) return i;
    const last = db.sessions[0];
    return last ? (last.dayIdx + 1) % days.length : 0;
  }
  function rollOver() {  // an unfinished day from an earlier date is saved to history as it was
    const a = db.active;
    if (a && a.date !== today()) { for (const i of Object.keys(a.days)) archive(a, +i); db.active = null; save(); }
  }
  function activeDay(i) {
    if (!db.active) db.active = { date: today(), view: i, days: {} };
    const a = db.active;
    if (!a.days[i]) a.days[i] = { checks: {}, items: {}, swaps: {} };
    const st = a.days[i];
    st.swaps = st.swaps || {};
    if (st.other) { st.stash = { [st.home ? 'gym' : 'home']: st.other }; delete st.other; }  // from the two-way switch
    st.stash = st.stash || {};
    return st;
  }
  function hasProgress(st) {
    if (st && modeOf(st) === 'cardio') return cardioFilled(st.cardio);
    return st && (Object.values(st.checks).some(Boolean) || Object.values(st.items).some(x => x.rating || (x.done || []).some(Boolean)));
  }
  function itemState(st, it) {
    const k = kOf(it), e = db.ex[k];
    if (!st.items[k]) st.items[k] = { weight: e.weight, reps: e.reps, secs: e.secs, done: [], rating: null, before: null };
    return st.items[k];
  }
  function archive(a, i) {
    const st = a.days[i];
    if (!hasProgress(st) || !db.plan.days[i]) return false;
    if (modeOf(st) === 'cardio') {
      const c = st.cardio, T = CTYPES[c.type] || CTYPES.run;
      db.sessions.unshift({ id: Date.now() + '-' + i, date: a.date, dayIdx: i, day: db.plan.days[i].day, theme: T.label, items: [], checks: 0,
        cardio: Object.assign({ type: c.type, dist: distOf(c), unit: T.unit, mins: parseMins(c.time), rating: c.rating || null }, c.type === 'incline' && num(c.incline) ? { incline: num(c.incline) } : {}) });
      delete a.days[i];
      return true;
    }
    const d = dayView(i, st);
    const items = effMain(d, st).map(it => {
      const k = kOf(it), x = st.items[k], e = db.ex[k];
      if (!e) return { name: it.name, kind: 'check', done: !!st.checks['main:' + k] };
      if (!x) return { name: it.name, key: k, kind: e.kind, skipped: true };
      return { name: it.name, key: k, kind: e.kind, weight: x.weight, reps: x.reps, secs: x.secs, setsDone: (x.done || []).filter(Boolean).length, sets: e.sets, rating: x.rating };
    });
    const checks = Object.values(st.checks).filter(Boolean).length;
    db.sessions.unshift(Object.assign({ id: Date.now() + '-' + i, date: a.date, dayIdx: i, day: d.day, theme: d.theme, items, checks }, d.home ? { home: true } : {}));
    delete a.days[i];
    return true;
  }

  // ---------- views ----------
  const routes = { today: viewToday, plan: viewPlan, history: viewHistory, ex: viewEx, upload: viewUpload, notes: viewNotes, how: viewHow, swap: viewSwap, homeedit: viewHomeEdit };
  let pendingPlan = null;
  function render() {
    rollOver();
    const [r, arg] = (location.hash.replace(/^#\/?/, '') || 'today').split('/');
    const fn = routes[r] || viewToday;
    document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === (r === 'ex' || r === 'upload' || r === 'notes' || r === 'homeedit' ? 'plan' : r === 'how' || r === 'swap' ? 'today' : r)));
    $view.innerHTML = fn(arg ? decodeURIComponent(arg) : undefined);
  }
  function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }

  function weekDone() {  // which plan days were done since Monday
    const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const from = mon.getFullYear() + '-' + String(mon.getMonth() + 1).padStart(2, '0') + '-' + String(mon.getDate()).padStart(2, '0');
    const set = new Set(db.sessions.filter(s => s.date >= from).map(s => s.day));
    return set;
  }

  function viewToday() {
    const days = db.plan.days;
    let i = db.active && db.active.date === today() && db.active.view != null ? db.active.view : dayIndexForToday();
    if (i >= days.length) i = 0;
    const st = activeDay(i), d = dayView(i, st), done = weekDone(), canHome = !!homeOf(days[i]), rest = isRestDay(days[i]);
    let mode = modeOf(st);
    if (mode === 'home' && !canHome) mode = 'gym';
    const cardio = mode === 'cardio';
    const chips = days.map((x, n) => `<button class="daychip${n === i ? ' on' : ''}${done.has(x.day) ? ' done' : ''}" data-act="day" data-i="${n}" aria-pressed="${n === i}">${esc(x.day.length > 9 ? x.day.slice(0, 9) : x.day.slice(0, 3))}</button>`).join('');
    const checklist = (title, list, sec) => !list.length ? '' : `
      <h2 class="sec">${title}</h2>
      <ul class="checks">${list.map(it => { const id = sec + ':' + kOf(it), on = !!st.checks[id]; return `
        <li class="crow"><button class="check${on ? ' on' : ''}" data-act="check" data-id="${esc(id)}" aria-pressed="${on}">
          <span class="box" aria-hidden="true"></span>
          <span class="ctext"><span class="cname">${esc(it.name)}</span>${it.note ? `<span class="cnote${careRe.test(it.note) ? ' care' : ''}">${esc(it.note)}</span>` : ''}</span>
          <span class="csets">${esc(it.sets)}</span></button>${infoBtn(it.name)}</li>`; }).join('')}</ul>`;
    const main = effMain(d, st);
    const mainChecks = main.filter(it => !db.ex[kOf(it)]);
    const rated = main.filter(it => db.ex[kOf(it)]);
    const ratedCount = rated.filter(it => (st.items[kOf(it)] || {}).rating).length;
    const modes = [['gym', rest ? 'Rest' : 'Gym']].concat(canHome ? [['home', 'At home']] : [], [['cardio', 'Cardio']]);
    const where = `
      <div class="where" style="grid-template-columns:repeat(${modes.length},1fr)" role="group" aria-label="What are you doing today?">
        ${modes.map(([m, label]) => `<button class="wb${mode === m ? ' on' : ''}" data-act="where" data-m="${m}" aria-pressed="${mode === m}">${label}</button>`).join('')}
      </div>
      ${d.home ? `<p class="muted small wherenote">Bodyweight only, no equipment. Ratings work the same, and it’s saved to History as a home workout. <a href="#/homeedit/${i}">Edit</a></p>` : ''}
      ${cardio ? `<p class="muted small wherenote">A run, swim, hike, ride, incline walk or tennis instead of ${rest ? 'resting' : 'the plan'} today. It’s saved to History as cardio.</p>` : ''}`;
    return `<div class="pad">
      <p class="eyebrow">${esc(db.plan.name)}</p>
      <div class="days" role="group" aria-label="Choose a day">${chips}</div>
      <h1 class="title">${esc(d.day)}</h1>
      <p class="theme">${cardio ? 'Cardio' : esc(d.theme)}${d.total && !cardio ? ` · <span class="muted">${esc(d.total)}</span>` : ''}</p>
      ${where}
      ${cardio ? cardioPanel(st) : `
      ${d.tip ? `<div class="tip">${tipHtml(d.tip)}</div>` : ''}
      ${checklist('Warm-up', warmupFor(d), 'warmup')}
      ${rated.length ? `<h2 class="sec">Main work <span class="muted small">${ratedCount} of ${rated.length} rated</span></h2>` : ''}
      ${rated.map(it => card(it, st)).join('')}
      ${checklist(rated.length ? 'Also today' : 'Today', mainChecks, 'main')}
      ${checklist('Finisher / cool-down', d.finisher, 'finisher')}`}
      <div class="finish">
        <button class="btn big" data-act="finish" ${hasProgress(st) ? '' : 'disabled'}>Finish ${esc(d.day)}</button>
        <p class="muted small center">${cardio ? 'Finishing saves your cardio to History.' : 'Ratings change next time’s numbers straight away. Finishing saves today to History.'}</p>
      </div>
    </div>`;
  }

  function card(it, st) {
    const k = kOf(it), e = db.ex[k], x = itemState(st, it);
    const dots = Array.from({ length: e.sets }, (_, n) => `<button class="dot${x.done[n] ? ' on' : ''}" data-act="set" data-k="${esc(k)}" data-n="${n}" aria-pressed="${!!x.done[n]}" aria-label="Set ${n + 1}">${n + 1}</button>`).join('');
    const side = perSide(it);
    let main;
    if (e.kind === 'weight') main = `
      <div class="target">
        <div class="stepper"><button class="icon" data-act="w" data-k="${esc(k)}" data-d="-1" aria-label="Less weight">−</button>
          <label class="big"><input inputmode="decimal" data-act="wset" data-k="${esc(k)}" value="${fmtKg(x.weight)}" aria-label="Weight in kg"><span>kg</span></label>
          <button class="icon" data-act="w" data-k="${esc(k)}" data-d="1" aria-label="More weight">+</button></div>
        <div class="reps"><span class="x">×</span><button class="icon sm" data-act="r" data-k="${esc(k)}" data-d="-1" aria-label="Fewer reps">−</button><b>${x.reps}</b><button class="icon sm" data-act="r" data-k="${esc(k)}" data-d="1" aria-label="More reps">+</button><span class="muted small">reps${esc(side)}</span></div>
      </div>
      <p class="muted small sub">${e.sets} sets${unitNote(e) ? ' · kg ' + unitNote(e) : ''}${e.guess ? ' · <span class="guess">starting guess, change it if it feels off</span>' : ''}</p>`;
    else if (e.kind === 'reps') main = `
      <div class="target"><div class="reps"><button class="icon" data-act="r" data-k="${esc(k)}" data-d="-1" aria-label="Fewer reps">−</button><b class="bigb">${x.reps}</b><button class="icon" data-act="r" data-k="${esc(k)}" data-d="1" aria-label="More reps">+</button><span class="muted">reps${esc(side)}</span></div></div>
      <p class="muted small sub">${e.sets} sets · no weight</p>`;
    else main = `
      <div class="target"><div class="reps"><button class="icon" data-act="s" data-k="${esc(k)}" data-d="-1" aria-label="Shorter">−</button><b class="bigb">${x.secs}s</b><button class="icon" data-act="s" data-k="${esc(k)}" data-d="1" aria-label="Longer">+</button><span class="muted">hold${esc(side)}</span></div></div>
      <p class="muted small sub">${e.sets} sets</p>`;
    const next = x.rating ? nextTarget(e, x, x.rating) : null;
    return `<article class="card${x.rating ? ' rated r-' + x.rating : ''}">
      <div class="chead"><h3>${esc(it.name)}</h3>${infoBtn(it.name)}</div>
      ${it.orig ? `<p class="swapped">Instead of ${esc(it.orig)}</p>` : ''}
      ${it.note ? `<p class="note${careRe.test(it.note) ? ' care' : ''}">${esc(it.note)}</p>` : ''}
      ${main}
      <div class="dots" role="group" aria-label="Tick each set">${dots}</div>
      <p class="ask">How was it?</p>
      <div class="rate" role="group" aria-label="Rate this exercise">
        ${Object.entries(RATE).map(([r, label]) => `<button class="rb ${r}${x.rating === r ? ' on' : ''}" data-act="rate" data-k="${esc(k)}" data-r="${r}" aria-pressed="${x.rating === r}">${label}</button>`).join('')}
      </div>
      ${next ? `<p class="next">Next time: <b>${esc(targetText(e, next))}</b>${x.rating === 'right' ? ' (same again)' : ''}</p>` : ''}
      ${it.home ? '' : `<a class="swaplink" href="#/swap/${encodeURIComponent(it.orig || it.name)}">${it.orig ? 'Change swap' : 'Can’t do this one? Swap it'}</a>`}
    </article>`;
  }

  function viewPlan() {
    const p = db.plan;
    return `<div class="pad">
      <p class="eyebrow">Your plan</p>
      <h1 class="title">${esc(p.name)}</h1>
      ${p.intro ? `<p class="muted">${esc(p.intro)}</p>` : ''}
      <p class="muted small">Loaded ${esc(niceDate(p.importedAt))}.${p.notes && p.notes.length ? ` <a href="#/notes">Read the plan’s notes</a>` : ''}</p>
      <label class="btn file">Upload a new plan<input type="file" accept=".html,.htm,text/html" data-act="planfile"></label>
      <p class="muted small">Pick the plan’s .html file. Your weights carry over for exercises with the same name.</p>
      ${p.days.map(d => `<section class="pday"><h2>${esc(d.day)} <span class="muted small">${esc(d.theme)}</span></h2>
        <ul class="plist">${effMain(d, null).map(it => { const e = db.ex[keyOf(it.name)]; return e
          ? `<li><a href="#/ex/${encodeURIComponent(keyOf(it.name))}"><span>${esc(it.name)}${it.orig ? `<small class="muted"> instead of ${esc(it.orig)}</small>` : ''}</span><b>${esc(targetText(e, e))}</b></a></li>`
          : `<li class="plain"><span>${esc(it.name)}</span><b class="muted">${esc(it.sets)}</b></li>`; }).join('')}</ul>
        ${homePlanList(d, p.days.indexOf(d))}</section>`).join('')}
      <section class="pday"><h2>Backup</h2>
        <p class="muted small">Everything lives on this phone. Save a backup file now and then, and keep it somewhere safe.</p>
        <div class="row"><button class="btn ghostb" data-act="export">Save backup</button>
        <label class="btn ghostb file">Restore backup<input type="file" accept=".json,application/json" data-act="restore"></label></div>
      </section>
    </div>`;
  }

  function homePlanList(d, i) {
    const h = homeOf(d);
    if (!h) return '';
    return `<details class="homev"><summary>At home: ${esc(h.theme)}${h.edited ? ' <span class="muted small">(edited)</span>' : ''}</summary>
      <ul class="plist">${h.main.map(homeItem).map(it => { const e = db.ex[it.key]; return e
        ? `<li><a href="#/ex/${encodeURIComponent(it.key)}"><span>${esc(it.name)}</span><b>${esc(targetText(e, e))}</b></a></li>`
        : `<li class="plain"><span>${esc(it.name)}</span><b class="muted">${esc(it.sets)}</b></li>`; }).join('')}</ul>
      <a class="btn ghostb sm editb" href="#/homeedit/${i}">Edit home version</a></details>`;
  }

  // ---------- editing a day's home version ----------
  const HSECS = [['warmup', 'Warm-up'], ['main', 'Main work'], ['finisher', 'Finisher / cool-down']];
  const plainTip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&');
  let homeDraft = null;
  function viewHomeEdit(arg) {
    const i = +arg, d = db.plan.days[i], h = d && homeOf(d);
    if (!h) return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a><p class="empty">${d ? 'Rest days don’t have a home version.' : 'That day isn’t in the plan any more.'}</p></div>`;
    if (!homeDraft || homeDraft.i !== i) homeDraft = { i, theme: h.theme, tip: plainTip(h.tip), warmup: clone(h.warmup), main: clone(h.main), finisher: clone(h.finisher) };
    const D = homeDraft;
    const rows = sec => D[sec].map((it, n) => `
      <div class="hrow" data-sec="${sec}">
        <input name="n" value="${esc(it.name)}" placeholder="Exercise" aria-label="Exercise name">
        <div class="hrow2"><input name="s" value="${esc(it.sets)}" placeholder="3 × 12" aria-label="Sets and reps">
          <button type="button" class="icon sm" data-act="hmove" data-sec="${sec}" data-n="${n}" data-d="-1" aria-label="Move up" ${n ? '' : 'disabled'}>↑</button>
          <button type="button" class="icon sm" data-act="hmove" data-sec="${sec}" data-n="${n}" data-d="1" aria-label="Move down" ${n < D[sec].length - 1 ? '' : 'disabled'}>↓</button>
          <button type="button" class="icon sm del" data-act="hdel" data-sec="${sec}" data-n="${n}" aria-label="Remove ${esc(it.name || 'exercise')}">×</button></div>
        <input name="t" value="${esc(it.note)}" placeholder="Note (optional)" aria-label="Note">
      </div>`).join('');
    return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a>
      <p class="eyebrow">Home version</p><h1 class="title">${esc(d.day)}</h1>
      <p class="muted small">Used when you pick “At home” on ${esc(d.day)}. The gym plan for ${esc(d.day)} is ${esc(d.theme)}.</p>
      <form class="form hedit" data-act="homesave" data-i="${i}">
        <label>Name<input name="theme" value="${esc(D.theme)}"></label>
        ${HSECS.map(([sec, title]) => `<h2 class="sec">${title}</h2>${rows(sec)}
          <button type="button" class="btn ghostb sm" data-act="hadd" data-sec="${sec}">+ Add ${sec === 'main' ? 'an exercise' : 'an item'}</button>`).join('')}
        <label>Tip (optional)<textarea name="tip" rows="3">${esc(D.tip)}</textarea></label>
        <p class="muted small">Main work gets a target and the Too easy / Just right / Too hard rating. Write sets like “3 × 12”, “3 × 10 each” or “3 × 30s”. Warm-up and finisher items are tick-only.</p>
        <button class="btn big">Save home version</button>
      </form>
      <div class="row gap"><button class="btn ghostb" data-act="hreset" data-i="${i}">Reset to the suggested home workout</button></div>
    </div>`;
  }
  function syncDraft() {
    const f = document.querySelector('form.hedit'); if (!f || !homeDraft) return;
    homeDraft.theme = f.elements.theme.value; homeDraft.tip = f.elements.tip.value;
    for (const [sec] of HSECS) homeDraft[sec] = [...f.querySelectorAll(`.hrow[data-sec="${sec}"]`)].map(r => ({
      name: r.querySelector('[name=n]').value, sets: r.querySelector('[name=s]').value, note: r.querySelector('[name=t]').value }));
  }

  function viewHow(name) {
    let it = null;
    const homes = Object.values(db.home || {});
    for (const d of db.plan.days.concat(homes)) for (const s of ['warmup', 'main', 'finisher']) for (const x of d[s] || []) if (!it && x.name === name) it = x;
    const g = guideFor(name || ''), demo = 'https://www.youtube.com/results?search_query=' + encodeURIComponent((name || '').replace(/\(.*?\)/g, '') + ' exercise how to');
    const photos = g && g.img ? `<figure class="photos">${[0, 1].map(n => `<div><img src="${esc(photoSrc(`guides/${g.img}/${n}.jpg`))}" alt="${esc(name)}: ${n ? 'end' : 'start'} position" loading="lazy" width="640" height="427"><span>${n ? 'End' : 'Start'}</span></div>`).join('')}
      ${g.photoNote ? `<figcaption>${esc(g.photoNote)}</figcaption>` : ''}</figure>` : '';
    return `<div class="pad"><a class="back" href="#/today" data-act="goback">‹ Back</a>
      <h1 class="title">${esc(name)}</h1>
      ${it ? `<p class="theme">${esc(it.sets)}</p>` : ''}
      ${it && it.note ? `<p class="note${careRe.test(it.note) ? ' care' : ''}">${esc(it.note)}</p>` : ''}
      ${photos}
      ${g ? `<h2 class="sec">How to do it</h2><ol class="steps">${g.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        ${g.watch ? `<div class="tip"><strong>Watch for:</strong> ${esc(g.watch)}</div>` : ''}`
        : `<p class="empty">There’s no written guide for this one yet.</p>`}
      <a class="btn ghostb demo" href="${esc(demo)}" target="_blank" rel="noopener">Watch a video demo</a>
      <p class="muted small">Opens a YouTube search, so it needs internet.${g && g.img ? ' Photos: Free Exercise DB (public domain).' : ''}</p>
    </div>`;
  }

  function viewSwap(orig) {
    const i = curDay(), d = db.plan.days[i], st = activeDay(i), k = keyOf(orig || '');
    const it = d && d.main.find(x => keyOf(x.name) === k);
    if (!it) return `<div class="pad"><a class="back" href="#/today">‹ Back</a><p class="empty">That exercise isn’t on today’s plan.</p></div>`;
    const cur = swapFor(k, st), perm = db.swaps[k], A = altsFor(it.name);
    const opts = A ? A.alts.map((a, n) => {
      const isCur = cur && cur.name === a.name;
      return `<article class="card alt${isCur ? ' on' : ''}">
        <div class="chead"><h3>${esc(a.name)}</h3>${infoBtn(a.name)}</div>
        <p class="note">${esc(a.why)}</p>
        ${isCur ? `<p class="next"><b>${perm && perm.name === a.name ? 'Using this every time' : 'Using this today'}</b></p>` : ''}
        <div class="row">
          <button class="btn sm" data-act="swap" data-o="${esc(it.name)}" data-i="${n}" data-perm="0">Today only</button>
          <button class="btn sm ghostb" data-act="swap" data-o="${esc(it.name)}" data-i="${n}" data-perm="1">Every time</button>
        </div></article>`; }).join('') : '';
    return `<div class="pad"><a class="back" href="#/today" data-act="goback">‹ Back</a>
      <p class="eyebrow">Swap</p><h1 class="title">${esc(it.name)}</h1>
      ${A ? `<p>These work the same muscles (<b>${esc(A.muscle.toLowerCase())}</b>) and go easy on golfer’s elbow: no curls, no underhand pulling and no heavy gripping.</p>` : ''}
      ${cur ? `<div class="row gap"><button class="btn ghostb" data-act="unswap" data-o="${esc(it.name)}">Go back to ${esc(it.name)}</button></div>` : ''}
      ${opts || `<p class="empty">No swap ideas for this one yet. Pick a machine for the same muscle that doesn’t need a hard grip.</p>`}
      <p class="muted small">“Every time” keeps the swap until you change it, and it shows on the Plan tab. Any exercise that still hurts the elbow: stop it and check with your physio.</p>
    </div>`;
  }

  function viewNotes() {
    const p = db.plan;
    return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a><h1 class="title">Plan notes</h1>
      ${(p.notes || []).map(n => `<h2 class="sec">${esc(n.title)}</h2><ul class="bul">${n.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
      ${p.disclaimer ? `<div class="tip care">${esc(p.disclaimer)}</div>` : ''}</div>`;
  }

  function viewEx(k) {
    const e = db.ex[k];
    if (!e) return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a><p class="empty">That exercise isn’t in the plan any more.</p></div>`;
    const hist = [];
    for (const s of db.sessions) for (const it of s.items) if ((it.key || keyOf(it.name)) === k && it.rating) hist.push({ date: s.date, it });
    return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a>
      <h1 class="title">${esc(e.name)}</h1>
      <p class="muted">${k.startsWith('home ') ? 'Home version. ' : ''}Plan says ${esc(e.planSets)}. Next time: <b>${esc(targetText(e, e))}</b></p>
      <a class="btn ghostb" href="#/how/${encodeURIComponent(e.name)}">How to do it</a>
      <form class="form" data-act="exsave" data-k="${esc(k)}">
        <label class="sw"><input type="checkbox" name="usesWeight" ${e.kind === 'weight' ? 'checked' : ''} ${e.kind === 'time' ? 'disabled' : ''}> Uses weight</label>
        ${e.kind === 'time' ? `<label>Hold (seconds)<input name="secs" inputmode="numeric" value="${e.secs}"></label>` : `
        <label>Recommended weight (kg)<input name="weight" inputmode="decimal" value="${e.weight == null ? '' : fmtKg(e.weight)}" placeholder="e.g. 10"></label>
        <label>Reps per set<input name="reps" inputmode="numeric" value="${e.reps}"></label>
        <label>Weight step (kg)<input name="step" inputmode="decimal" value="${fmtKg(e.step)}"><span class="muted small">How much “too easy” adds or “too hard” takes off. Normally 1 kg.</span></label>`}
        <button class="btn big">Save</button>
      </form>
      <h2 class="sec">Past ratings</h2>
      ${hist.length ? `<ul class="hist">${hist.slice(0, 20).map(h => `<li><span>${esc(niceDate(h.date))}</span><span>${esc(targetText(e, h.it))}</span><span class="pill ${h.it.rating}">${RATE[h.it.rating]}</span></li>`).join('')}</ul>` : '<p class="empty">No ratings yet.</p>'}
    </div>`;
  }

  // ---------- history calendar ----------
  // Green: a workout was saved that day (even a partial one). Blue: the plan has a rest day on that weekday.
  // Red: a past training day with nothing saved, counted from the day the app was first opened.
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const isRestDay = d => /\brest\b/i.test(d.theme) || /\brest\b/i.test(d.day);
  function planDayOn(date) {  // only plans named by weekday can say which day is planned
    const wd = WEEKDAYS[new Date(date + 'T12:00:00').getDay()];
    return db.plan.days.find(d => d.day.toLowerCase().startsWith(wd)) || null;
  }
  function dayStatus(date, byDate) {
    if (byDate[date]) return 'done';
    const pd = planDayOn(date);
    if (date < trackFrom()) return '';  // before she started using the app
    if (pd && isRestDay(pd)) return 'rest';
    if (date < today() && date >= trackFrom()) return 'missed';
    return date === today() ? 'today' : '';
  }
  function trackFrom() {
    const first = db.sessions.length ? db.sessions[db.sessions.length - 1].date : db.startDate;
    return first < db.startDate ? first : db.startDate;
  }
  let calMonth = null, calSel = null;
  function viewHistory() {
    const byDate = {};
    for (const s of db.sessions) (byDate[s.date] = byDate[s.date] || []).push(s);
    if (!calMonth) calMonth = today().slice(0, 7);
    if (!calSel) calSel = today();
    const [y, m] = calMonth.split('-').map(Number);
    const first = new Date(y, m - 1, 1, 12), lead = (first.getDay() + 6) % 7, daysIn = new Date(y, m, 0).getDate();
    const cells = [];
    for (let n = 0; n < lead; n++) cells.push('<span class="cal-pad"></span>');
    let done = 0, missed = 0, rest = 0;
    for (let d = 1; d <= daysIn; d++) {
      const date = iso(new Date(y, m - 1, d, 12)), st = dayStatus(date, byDate);
      if (st === 'done') done++; else if (st === 'missed') missed++; else if (st === 'rest' && date <= today()) rest++;
      const label = { done: 'workout done', missed: 'missed', rest: 'rest day', today: 'today' }[st] || '';
      cells.push(`<button class="cal-day ${st}${date === today() ? ' is-today' : ''}${date === calSel ? ' sel' : ''}" data-act="calday" data-d="${date}" aria-label="${esc(niceDate(date))}${label ? ', ' + label : ''}" aria-pressed="${date === calSel}">${d}</button>`);
    }
    const monthName = first.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
    const canNext = calMonth < today().slice(0, 7);
    const weekdayRow = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="cal-wd" aria-hidden="true">${x}</span>`).join('');
    const sel = byDate[calSel] || [], selSt = dayStatus(calSel, byDate), pd = planDayOn(calSel);
    const planned = pd ? `${esc(pd.day)}: ${esc(pd.theme)}` : '';
    let detail;
    if (sel.length) detail = sel.map(sessionCard).join('');
    else if (selSt === 'rest') detail = `<p class="empty">Planned rest day${pd ? ` (${esc(pd.theme)})` : ''}.</p>`;
    else if (selSt === 'missed') detail = `<p class="empty">No workout saved.${planned ? ` The plan had ${planned}.` : ''}</p>
      <button class="btn ghostb" data-act="markdone" data-d="${calSel}">I did train this day</button>`;
    else if (calSel === today()) detail = `<p class="empty">Nothing saved yet today. Finish a workout and it turns green.</p>`;
    else detail = `<p class="empty">${calSel > today() ? (planned ? `Planned: ${planned}.` : 'Coming up.') : 'Before you started using the app.'}</p>`;
    return `<div class="pad"><h1 class="title">History</h1>
      <section class="cal" aria-label="Workout calendar">
        <div class="cal-head"><button class="icon" data-act="calmove" data-d="-1" aria-label="Previous month">‹</button>
          <h2>${esc(monthName)}</h2>
          <button class="icon" data-act="calmove" data-d="1" aria-label="Next month" ${canNext ? '' : 'disabled'}>›</button></div>
        <div class="cal-grid">${weekdayRow}${cells.join('')}</div>
        <div class="cal-key"><span><i class="k done"></i>Done ${done}</span><span><i class="k missed"></i>Missed ${missed}</span><span><i class="k rest"></i>Rest ${rest}</span></div>
      </section>
      <h2 class="sec">${esc(new Date(calSel + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }))}</h2>
      ${detail}
    </div>`;
  }
  function sessionCard(s) {
    const items = s.items.filter(it => it.kind !== 'check' && !it.skipped);
    if (s.cardio) return `<section class="hday"><h2>${esc(s.day)} <span class="pill home">Cardio</span></h2>
      <ul class="hist"><li><span>${esc((CTYPES[s.cardio.type] || {}).label || 'Cardio')}</span><span>${esc(cardioLine(s.cardio) || 'No distance or time')}</span>${s.cardio.rating ? `<span class="pill ${s.cardio.rating}">${RATE[s.cardio.rating]}</span>` : '<span class="pill">Not rated</span>'}</li></ul>
      <button class="linkbtn" data-act="delsession" data-id="${esc(s.id)}">Delete</button></section>`;
    return `<section class="hday"><h2>${esc(s.day)}${s.home ? ' <span class="pill home">At home</span>' : ''} <span class="muted small">${esc(s.theme || '')}</span></h2>
      ${items.length ? `<ul class="hist">${items.map(it => `<li><span>${esc(it.name)}</span><span>${esc(targetText(it, it))}${it.sets ? ` <span class="muted small">${it.setsDone}/${it.sets} sets</span>` : ''}</span>${it.rating ? `<span class="pill ${it.rating}">${RATE[it.rating]}</span>` : '<span class="pill">Not rated</span>'}</li>`).join('')}</ul>` : s.manual ? '<p class="muted">Marked as done.</p>' : ''}
      ${s.checks ? `<p class="muted small">${s.checks} warm-up / cool-down item${s.checks === 1 ? '' : 's'} ticked</p>` : ''}
      <button class="linkbtn" data-act="delsession" data-id="${esc(s.id)}">Delete</button></section>`;
  }

  function viewUpload() {
    if (!pendingPlan) { location.hash = '#/plan'; return ''; }
    const p = pendingPlan, newKeys = new Set(), oldKeys = new Set(Object.keys(db.ex));
    for (const d of p.days) for (const it of d.main) if (kindFor(it).kind !== 'check') newKeys.add(keyOf(it.name));
    const kept = [...newKeys].filter(k => oldKeys.has(k)), added = [...newKeys].filter(k => !oldKeys.has(k));
    const gone = [...oldKeys].filter(k => !newKeys.has(k) && inCurrentPlan(k));
    const setsOf = k => { for (const d of p.days) for (const it of d.main) if (keyOf(it.name) === k) return it.sets; return ''; };
    const changed = kept.filter(k => db.ex[k].planSets !== setsOf(k));
    const nameOf = k => { for (const d of p.days) for (const it of d.main) if (keyOf(it.name) === k) return it.name; return db.ex[k] ? db.ex[k].name : k; };
    return `<div class="pad"><a class="back" href="#/plan">‹ Plan</a>
      <p class="eyebrow">New plan</p><h1 class="title">${esc(p.name)}</h1>
      <p>${p.days.length} days: ${esc(p.days.map(d => d.day).join(', '))}.</p>
      ${changed.length ? `<h2 class="sec">Sets or reps changed (${changed.length})</h2><p class="muted small">Your weight stays, the reps follow the new plan.</p><ul class="bul">${changed.map(k => `<li>${esc(nameOf(k))}: ${esc(db.ex[k].planSets)} → ${esc(setsOf(k))}</li>`).join('')}</ul>` : ''}
      ${kept.length ? `<details class="kept"><summary>Keeps your weights (${kept.length})</summary><ul class="bul">${kept.map(k => `<li>${esc(nameOf(k))}</li>`).join('')}</ul></details>` : ''}
      ${added.length ? `<h2 class="sec">New exercises (${added.length})</h2><p class="muted small">These start from a guess. Change it on the day if it feels off.</p><ul class="bul">${added.map(k => `<li>${esc(nameOf(k))}</li>`).join('')}</ul>` : ''}
      ${gone.length ? `<h2 class="sec">Dropped (${gone.length})</h2><p class="muted small">History for these stays.</p><ul class="bul">${gone.map(k => `<li>${esc(nameOf(k))}</li>`).join('')}</ul>` : ''}
      <div class="row gap"><button class="btn big" data-act="useplan">Use this plan</button></div>
      <p class="muted small">Anything you’ve already started today is saved to History first.</p></div>`;
  }
  function inCurrentPlan(k) { return db.plan.days.some(d => d.main.some(it => keyOf(it.name) === k)); }

  // ---------- actions ----------
  function curDay() { return db.active ? db.active.view : dayIndexForToday(); }
  function stFor() { const i = curDay(); return activeDay(i); }
  function withItem(k, fn) {
    const st = stFor(), e = db.ex[k], x = st.items[k]; if (!e || !x) return;
    fn(e, x);
    if (x.rating) applyRating(e, x, x.rating);
    save(); rerender();
  }
  function applyRating(e, x, r) {
    if (!x.before) x.before = { weight: e.weight, reps: e.reps, secs: e.secs, guess: e.guess };
    const n = nextTarget(e, x, r);
    e.weight = n.weight; e.reps = n.reps; e.secs = n.secs; e.guess = false;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'FORM') return;
    const act = b.dataset.act, k = b.dataset.k;
    if (act === 'goback') { if (history.length > 1) { ev.preventDefault(); history.back(); } return; }
    if (act === 'day') {
      if (!db.active || db.active.date !== today()) db.active = { date: today(), view: 0, days: {} };
      db.active.view = +b.dataset.i; save(); render(); window.scrollTo(0, 0); return;
    }
    if (act === 'where') {
      const st = stFor(), m = b.dataset.m, cur = modeOf(st);
      if (m === cur) return;
      st.stash[cur] = { checks: st.checks, items: st.items };  // gym, home and cardio progress are kept apart
      const o = st.stash[m] || { checks: {}, items: {} }; delete st.stash[m];
      st.checks = o.checks; st.items = o.items; st.mode = m; st.home = m === 'home';
      save(); rerender(); return;
    }
    if (act === 'ctype') { const c = stFor().cardio; if (c) { c.type = b.dataset.t; save(); rerender(); } return; }
    if (act === 'crate') {
      const c = stFor().cardio; if (!c) return;
      c.rating = c.rating === b.dataset.r ? null : b.dataset.r;  // tap again to undo
      save(); rerender(); return;
    }
    if (act === 'hadd' || act === 'hdel' || act === 'hmove') {
      syncDraft(); const list = homeDraft[b.dataset.sec], n = +b.dataset.n;
      if (act === 'hadd') list.push({ name: '', sets: b.dataset.sec === 'main' ? '3 × 12' : '', note: '' });
      else if (act === 'hdel') list.splice(n, 1);
      else { const j = n + +b.dataset.d; if (j >= 0 && j < list.length) [list[n], list[j]] = [list[j], list[n]]; }
      rerender();
      if (act === 'hadd') { const r = document.querySelectorAll(`.hrow[data-sec="${b.dataset.sec}"] [name=n]`); if (r.length) r[r.length - 1].focus(); }
      return;
    }
    if (act === 'hreset') {
      const i = +b.dataset.i, d = db.plan.days[i], L = suggestHome(db.plan.days)[i];
      if (!L) return;
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to reset ' + d.day; return; }
      db.home[keyOf(d.day)] = fromLib(L, d); ensureHome(); homeDraft = null; save(); toast(d.day + '’s home version reset'); rerender(); return;
    }
    if (act === 'check') { const st = stFor(); st.checks[b.dataset.id] = !st.checks[b.dataset.id]; save(); rerender(); return; }
    if (act === 'set') return withItem(k, (e, x) => { x.done[+b.dataset.n] = !x.done[+b.dataset.n]; });
    if (act === 'w') return withItem(k, (e, x) => { x.weight = Math.max(0, Math.round((x.weight + e.step * +b.dataset.d) * 100) / 100); });
    if (act === 'r') return withItem(k, (e, x) => { x.reps = Math.max(1, x.reps + +b.dataset.d); });
    if (act === 's') return withItem(k, (e, x) => { x.secs = Math.max(5, x.secs + 5 * +b.dataset.d); });
    if (act === 'rate') {
      const st = stFor(), e = db.ex[k], x = st.items[k], r = b.dataset.r;
      if (x.rating === r) {  // tap again to undo
        Object.assign(e, { weight: x.before.weight, reps: x.before.reps, secs: x.before.secs, guess: x.before.guess });
        x.rating = null; x.before = null;
      } else {
        if (x.before) Object.assign(e, { weight: x.before.weight, reps: x.before.reps, secs: x.before.secs });
        x.rating = r; x.before = null; applyRating(e, x, r);
      }
      save(); rerender(); return;
    }
    if (act === 'finish') {
      const i = curDay();
      if (archive(db.active, i)) { save(); calMonth = null; calSel = null; location.hash = '#/history'; render(); cheer(); }
      return;
    }
    if (act === 'useplan') {
      if (db.active) { for (const i of Object.keys(db.active.days)) archive(db.active, +i); db.active = null; }
      setPlan(pendingPlan); pendingPlan = null; save(); toast('New plan loaded'); location.hash = '#/today'; return;
    }
    if (act === 'export') {
      const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-training-backup-' + today() + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return;
    }
    if (act === 'swap' || act === 'unswap') {
      const i = curDay(), d = db.plan.days[i], st = activeDay(i), orig = d.main.find(x => x.name === b.dataset.o);
      if (!orig) return;
      const k = keyOf(orig.name);
      if (act === 'unswap') { delete db.swaps[k]; delete st.swaps[k]; save(); toast('Back to ' + orig.name); location.hash = '#/today'; return; }
      const a = altsFor(orig.name).alts[+b.dataset.i], pick = { name: a.name, why: a.why };
      if (!db.ex[keyOf(a.name)]) ensureEx({ name: a.name, sets: orig.sets }, false);
      if (b.dataset.perm === '1') { db.swaps[k] = pick; delete st.swaps[k]; } else st.swaps[k] = pick;
      save(); toast('Swapped for ' + a.name); location.hash = '#/today'; return;
    }
    if (act === 'calday') { calSel = b.dataset.d; rerender(); return; }
    if (act === 'calmove') {
      const [y, m] = calMonth.split('-').map(Number), d = new Date(y, m - 1 + +b.dataset.d, 1, 12);
      calMonth = iso(d).slice(0, 7); calSel = calMonth === today().slice(0, 7) ? today() : iso(d); rerender(); return;
    }
    if (act === 'markdone') {
      const date = b.dataset.d, pd = planDayOn(date);
      db.sessions.push({ id: Date.now() + '-m', date, dayIdx: pd ? db.plan.days.indexOf(pd) : -1, day: pd ? pd.day : 'Workout', theme: pd ? pd.theme : '', items: [], checks: 0, manual: true });
      db.sessions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      save(); rerender(); return;
    }
    if (act === 'delsession') {
      if (b.dataset.armed) { db.sessions = db.sessions.filter(s => s.id !== b.dataset.id); save(); rerender(); }
      else { b.dataset.armed = '1'; b.textContent = 'Tap again to delete'; b.classList.add('armed'); }
    }
  });
  document.addEventListener('change', ev => {
    const t = ev.target, act = t.dataset && t.dataset.act;
    if (act === 'wset') { const v = parseFloat(String(t.value).replace(',', '.')); if (v >= 0) withItem(t.dataset.k, (e, x) => { x.weight = v; }); else rerender(); }
    if (act === 'planfile' && t.files[0]) readFile(t.files[0]).then(txt => {
      try { pendingPlan = P.parsePlanHtml(txt); location.hash = '#/upload'; render(); }
      catch (err) { toast(err.message); }
    });
    if (act === 'restore' && t.files[0]) readFile(t.files[0]).then(txt => {
      try { const d = JSON.parse(txt); if (!d.plan || !d.ex || !Array.isArray(d.sessions)) throw new Error(); db = d; db.swaps = db.swaps || {}; ensureHome(); save(); toast('Backup restored'); render(); }
      catch (err) { toast('That isn’t a backup file from this app.'); }
    });
  });
  document.addEventListener('input', ev => {  // typed live, without redrawing, so the keyboard stays up
    const t = ev.target, act = t.dataset && t.dataset.act;
    if (act !== 'cdist' && act !== 'ctime' && act !== 'cincl') return;
    const st = stFor(), c = st.cardio; if (!c) return;
    c[{ cdist: 'dist', ctime: 'time', cincl: 'incline' }[act]] = t.value; save();
    const pace = paceText(c.type, distOf(c), parseMins(c.time)), p = document.getElementById('cpace');
    if (p) { p.hidden = !pace; p.innerHTML = 'Pace: <b>' + esc(pace) + '</b>'; }
    const f = document.querySelector('[data-act="finish"]'); if (f) f.disabled = !hasProgress(st);
  });
  document.addEventListener('submit', ev => {
    const f = ev.target;
    if (f.dataset.act === 'homesave') {
      ev.preventDefault(); syncDraft();
      const i = +f.dataset.i, d = db.plan.days[i], D = homeDraft, tidy = l => l.map(x => ({ name: x.name.trim(), sets: x.sets.trim(), note: x.note.trim() })).filter(x => x.name);
      const main = tidy(D.main);
      if (!main.length) { toast('Add at least one main exercise.'); return; }
      const old = db.home[keyOf(d.day)] || {};
      db.home[keyOf(d.day)] = Object.assign({}, old, { forTheme: d.theme, edited: true, theme: D.theme.trim() || 'At home', tip: D.tip.trim(), warmup: tidy(D.warmup), main, finisher: tidy(D.finisher) });
      ensureHome(); homeDraft = null; save(); toast('Home version saved'); location.hash = '#/plan'; return;
    }
    if (f.dataset.act !== 'exsave') return; ev.preventDefault();
    const e = db.ex[f.dataset.k], fd = new FormData(f), num = n => parseFloat(String(fd.get(n) || '').replace(',', '.'));
    if (e.kind === 'time') { if (num('secs') > 0) e.secs = Math.round(num('secs')); }
    else {
      const uses = !!fd.get('usesWeight');
      e.kind = uses ? 'weight' : 'reps';
      if (uses) { e.weight = num('weight') >= 0 ? num('weight') : (e.weight || 10); if (num('step') > 0) e.step = num('step'); }
      if (num('reps') > 0) e.reps = Math.round(num('reps'));
    }
    e.guess = false; save(); toast('Saved'); location.hash = '#/plan';
  });
  const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsText(f); });

  // Remember where each screen was scrolled, so coming back from a how-to lands on the same exercise.
  const scrolls = {}; let lastHash = location.hash;
  window.addEventListener('scroll', () => { scrolls[lastHash] = window.scrollY; }, { passive: true });
  window.addEventListener('hashchange', () => {
    const back = /^#\/(how|swap)\//.test(lastHash); lastHash = location.hash;
    if (!/^#\/homeedit\//.test(location.hash)) homeDraft = null;
    render(); window.scrollTo(0, back ? (scrolls[location.hash] || 0) : 0);
  });
  load(); save(); render();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

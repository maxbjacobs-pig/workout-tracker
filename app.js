// Workout tracker v1: single-user, offline, data stored on the phone (IndexedDB).
'use strict';
{
const APP_VERSION = '1.2.0';
const DAY = 864e5;
const RPES = [6, 7, 7.5, 8, 8.5, 9, 9.5, 10];
const HINT_RPE = 8.5; // last session at or below this RPE (and inside the rep range) → suggest adding weight
const SECTIONS = { main: 'Main', finisher: 'Finisher', circuit: 'Circuit', mobility: 'Mobility' };

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const r2 = x => Math.round(x * 100) / 100;
const num = x => (x == null || x === '' || isNaN(x)) ? '–' : String(r2(+x));
const parseNum = v => { if (v == null) return null; v = String(v).replace(',', '.').trim(); if (v === '') return null; const n = parseFloat(v); return isNaN(n) ? null : n; };
const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------- storage ----------
const Store = {
  db: null, mode: 'memory',
  async open() {
    try {
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('workout-tracker', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
      this.mode = 'idb';
    } catch (e) {
      try { localStorage.setItem('wt-probe', '1'); localStorage.removeItem('wt-probe'); this.mode = 'local'; }
      catch (e2) { this.mode = 'memory'; }
    }
  },
  async get() {
    if (this.mode === 'idb') return new Promise((res, rej) => {
      const r = this.db.transaction('kv').objectStore('kv').get('state');
      r.onsuccess = () => res(r.result ? JSON.parse(r.result) : null); r.onerror = () => rej(r.error);
    });
    if (this.mode === 'local') { const v = localStorage.getItem('wt-state'); return v ? JSON.parse(v) : null; }
    return null;
  },
  async put(json) {
    if (this.mode === 'idb') return new Promise((res, rej) => {
      const tx = this.db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(json, 'state'); tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
    if (this.mode === 'local') localStorage.setItem('wt-state', json);
  }
};

let S = null; // persisted state
const UI = { focus: null, rest: null, openMenu: null, pick: null, q: '', group: '', equip: '', showArchived: false, weekOffset: 0, openMuscle: null, scroll: {}, undo: null };
let saveTimer = null;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 250); }
function flush() {
  clearTimeout(saveTimer); saveTimer = null;
  Store.put(JSON.stringify(S)).catch(e => toast('Could not save: ' + e.message));
}
document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) flush(); });
window.addEventListener('pagehide', () => { if (saveTimer) flush(); });

function freshState() {
  return {
    v: 1, exercises: seedExercises(), templates: seedTemplates(), workouts: [], active: null, bodyweight: [],
    settings: { next: 'tpl-1', choices: {}, lastExport: null, remindExport: true, planVersion: PLAN_VERSION, planDismissed: false }
  };
}
function snapshot(label) { UI.undo = { json: JSON.stringify(S), label }; }
function undo() { if (!UI.undo) return; S = JSON.parse(UI.undo.json); UI.undo = null; save(); hideToast(); render(); }

// ---------- plan updates ----------
// Swaps in the newest starting sessions. Only templates and the exercise library change:
// logged workouts, sets and bodyweight are never touched. The old sessions are kept in S.planBackup for undo.
const planUpdateAvailable = () => (S.settings.planVersion || 1) < PLAN_VERSION;
function applyPlanUpdate() {
  S.planBackup = { at: Date.now(), from: S.settings.planVersion || 1, next: S.settings.next,
    templates: JSON.parse(JSON.stringify(S.templates)) };
  const have = new Set(S.exercises.map(e => e.id));
  seedExercises().forEach(e => { if (!have.has(e.id)) S.exercises.push(e); });
  PLAN2_LIBRARY_FIXES.forEach(f => {
    const e = S.exercises.find(x => x.id === f.id); if (!e) return;
    Object.keys(f.from).forEach(k => { if (JSON.stringify(e[k]) === JSON.stringify(f.from[k])) e[k] = JSON.parse(JSON.stringify(f.to[k])); });
  });
  const seeded = seedTemplates(), ids = new Set(seeded.map(t => t.id));
  S.templates = seeded.concat(S.templates.filter(t => !ids.has(t.id))); // sessions you added yourself stay, after Gym 5
  const old = S.settings.next;
  S.settings.next = old === 'tpl-4' ? 'tpl-5' : (S.templates.some(t => t.id === old) ? old : 'tpl-1'); // after Gym 3 comes the new Gym 4
  S.settings.planVersion = PLAN_VERSION; S.settings.planDismissed = false;
  flush();
}
function undoPlanUpdate() {
  const b = S.planBackup; if (!b) return;
  S.templates = b.templates; S.settings.next = b.next; S.settings.planVersion = b.from; S.settings.planDismissed = true;
  delete S.planBackup; flush();
}

// ---------- data helpers ----------
const exMap = () => { const m = {}; S.exercises.forEach(e => m[e.id] = e); return m; };
let EX = {};
const ex = id => EX[id] || { id, name: '(deleted exercise)', loadType: 'weight', secondary: [], tags: [], step: 2.5, primary: null };
// Newest first. Cached because imported history can hold hundreds of workouts and this runs for every set shown.
let finCache = { arr: null, len: -1, list: [] };
const finished = () => {
  if (finCache.arr !== S.workouts || finCache.len !== S.workouts.length)
    finCache = { arr: S.workouts, len: S.workouts.length, list: S.workouts.filter(w => w.endedAt).sort((a, b) => b.startedAt - a.startedAt) };
  return finCache.list;
};
const working = it => (it.sets || []).filter(s => s.done && !s.warmup);
const isLift = e => e.loadType === 'weight' || e.loadType === 'added';
const e1rmRaw = (w, r) => (w || 0) * (1 + (r || 0) / 30);
const e1rm = (w, r) => (w > 0 && r > 0 && r <= 10) ? e1rmRaw(w, r) : 0;

function lastSession(exId, before = Infinity, excludeId = null) {
  for (const w of finished()) {
    if (w.id === excludeId || w.startedAt >= before) continue;
    for (const it of w.items) if (it.ex === exId) { const ws = working(it); if (ws.length) return { w, it, sets: ws }; }
  }
  return null;
}
function lastRun(km, before, excludeId) {
  if (!km) return null;
  for (const w of finished()) {
    if (w.id === excludeId || w.startedAt >= before) continue;
    for (const it of w.items) if (ex(it.ex).loadType === 'distance')
      for (const s of working(it)) if (s.km && s.sec && Math.abs(s.km - km) / km <= 0.2) return s;
  }
  return null;
}

function fmtDur(sec) {
  if (sec == null || isNaN(sec)) return '–';
  sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}
function parseDur(v) {
  if (v == null || String(v).trim() === '') return null;
  const p = String(v).trim().split(':').map(x => parseFloat(x.replace(',', '.')));
  if (p.some(isNaN)) return null;
  return p.reduce((a, x) => a * 60 + x, 0);
}
function setText(e, s, short) {
  const w = num(s.weight), r = s.reps ?? '–';
  switch (e.loadType) {
    case 'weight': return short ? `${w}×${r}` : `${w} kg × ${r}`;
    case 'added': return !s.weight ? (short ? `BW×${r}` : `bodyweight × ${r}`) : short ? `+${w}×${r}` : `+${w} kg × ${r}`;
    case 'reps': return short ? `${r}` : `${r} reps`;
    case 'time': return `${s.sec ?? '–'} s`;
    case 'distance': return `${num(s.km)} km · ${fmtDur(s.sec)}`;
    default: return 'done';
  }
}
function rpeText(s) { return s.rpe != null ? ` @ ${s.rpe}` : ''; }
function topSet(e, sets) {
  if (!sets.length) return null;
  if (isLift(e)) return sets.reduce((b, s) => (s.weight || 0) > (b.weight || 0) || ((s.weight || 0) === (b.weight || 0) && (s.reps || 0) > (b.reps || 0)) ? s : b);
  if (e.loadType === 'reps') return sets.reduce((b, s) => (s.reps || 0) > (b.reps || 0) ? s : b);
  if (e.loadType === 'time') return sets.reduce((b, s) => (s.sec || 0) > (b.sec || 0) ? s : b);
  return sets[0];
}
const fmtDate = (t, opts = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('en-AU', opts);
function ago(t) {
  const d = Math.floor((startOfDay(Date.now()) - startOfDay(t)) / DAY);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : d < 60 ? `${Math.round(d / 7)} weeks ago` : fmtDate(t);
}
function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function weekStart(t) { const d = new Date(startOfDay(t)); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return d.getTime(); }
function addDays(t, n) { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); }

function targetText(e, tgt) {
  if (!tgt) return '';
  if (e.loadType === 'check') return '';
  const n = tgt.sets || 0;
  let range = '';
  if (tgt.lo != null) range = tgt.hi != null && tgt.hi !== tgt.lo ? `${tgt.lo}–${tgt.hi}` : `${tgt.lo}`;
  if (e.loadType === 'time' && range) range += ' s';
  const side = tgt.perSide || e.unilateral ? (e.loadType === 'time' ? ' / side' : ' / side') : '';
  const unit = tgt.section === 'circuit' ? (n === 1 ? ' round' : ' rounds') : '';
  return range ? `${n} × ${range}${side}` : `${n}${unit || (n === 1 ? ' set' : ' sets')}${side}`;
}

// Overload hint, weight first.
function hint(e, tgt, last) {
  if (!last || !isLift(e) || !last.sets.length) return null;
  const lo = tgt?.lo, hi = tgt?.hi;
  const inRange = lo == null || last.sets.every(s => (s.reps || 0) >= lo);
  const easy = last.sets.every(s => s.rpe != null && s.rpe <= HINT_RPE);
  const step = e.step || 2.5;
  const range = lo != null ? (hi != null && hi !== lo ? `${lo}–${hi}` : `${lo}`) : '';
  if (inRange && easy) return { kind: 'add', step, text: `Try +${num(step)} kg` + (range ? `, keep ${range} reps` : '') };
  if (!inRange || last.sets.some(s => s.rpe != null && s.rpe >= 9)) return { kind: 'hold', text: 'Same weight' + (range ? `, aim for ${range} reps` : ' as last time') };
  return { kind: 'none', text: `Log RPE to get a weight hint` };
}

function buildSets(exId, tgt, before, excludeId) {
  const e = ex(exId);
  if (e.loadType === 'check') return [];
  const n = Math.max(1, tgt?.sets || 3);
  const last = lastSession(exId, before, excludeId);
  const h = hint(e, tgt, last);
  return Array.from({ length: n }, (_, i) => {
    const s = { id: uid(), done: false, warmup: false, rpe: null, weight: null, reps: null, sec: null, km: null };
    const b = last ? last.sets[Math.min(i, last.sets.length - 1)] : null;
    if (b) {
      s.weight = b.weight ?? null; s.reps = b.reps ?? null; s.sec = b.sec ?? null; s.km = b.km ?? null;
      if (h && h.kind === 'add') {
        s.weight = r2((b.weight || 0) + h.step);
        if (tgt?.lo != null && b.reps != null) s.reps = clamp(b.reps, tgt.lo, tgt.hi ?? b.reps);
      }
    } else {
      if (['weight', 'added', 'reps'].includes(e.loadType)) s.reps = tgt?.hi ?? tgt?.lo ?? null;
      if (e.loadType === 'added') s.weight = 0;
      if (e.loadType === 'time') s.sec = tgt?.lo ?? null;
    }
    return s;
  });
}

function makeItem(exId, tgt, tid) {
  const e = ex(exId);
  return {
    id: uid(), tid: tid || null, ex: exId, options: tgt?.options || [exId], ss: !!tgt?.ss, section: tgt?.section || 'main',
    tgt: { sets: tgt?.sets ?? 3, lo: tgt?.lo ?? null, hi: tgt?.hi ?? null, perSide: !!tgt?.perSide, rest: tgt?.rest ?? 90, section: tgt?.section || 'main' },
    notes: '',
    checklist: e.loadType === 'check' ? (tgt?.checklist || ['Item']).map(l => ({ label: l, done: false })) : null,
    sets: buildSets(exId, tgt)
  };
}

function startWorkout(tplId) {
  const tp = S.templates.find(t => t.id === tplId);
  const w = { id: uid(), name: tp ? tp.name : 'Workout', subtitle: tp?.subtitle || '', templateId: tp?.id || null,
    startedAt: Date.now(), endedAt: null, notes: '', durMin: tp?.durMin || null, durMax: tp?.durMax || null, items: [] };
  if (tp) w.items = tp.items.map(it => {
    const options = [it.ex, ...(it.alts || [])];
    const chosen = options.includes(S.settings.choices[it.id]) ? S.settings.choices[it.id] : it.ex;
    return makeItem(chosen, Object.assign({}, it, { options }), it.id);
  });
  S.active = w; UI.focus = null; UI.rest = null; save(); go('#/active');
}
function startRun() {
  const w = { id: uid(), name: 'Run', subtitle: '', templateId: null, startedAt: Date.now(), endedAt: null, notes: '', items: [] };
  const it = makeItem('run', { sets: 1, rest: 0 });
  if (!it.sets[0].km) it.sets[0].km = null;
  w.items.push(it); S.active = w; UI.focus = null; save(); go('#/active');
}

// Order sets are done in: supersets and circuits alternate round by round.
function groups(items) {
  const gs = [];
  items.forEach((it, i) => {
    const linked = i > 0 && it.ss && items[i - 1].section === it.section;
    if (linked) gs[gs.length - 1].push(i); else gs.push([i]);
  });
  return gs;
}
function labelsFor(items) {
  const out = []; let n = 0;
  groups(items).forEach(g => { n++; g.forEach((i, k) => out[i] = g.length > 1 ? n + 'ABCDEFGH'[k] : String(n)); });
  return out;
}
function setOrder(w) {
  const order = [];
  groups(w.items).forEach(g => {
    const max = Math.max(0, ...g.map(i => w.items[i].sets.length));
    for (let r = 0; r < max; r++) g.forEach(i => { const s = w.items[i].sets[r]; if (s) order.push({ i, r, s }); });
  });
  return order;
}
function nextFocus(w) { const o = setOrder(w).find(x => !x.s.done); return o ? o.s.id : null; }
function findSet(w, sid) {
  for (let i = 0; i < w.items.length; i++) { const r = w.items[i].sets.findIndex(s => s.id === sid); if (r >= 0) return { i, r, it: w.items[i], s: w.items[i].sets[r] }; }
  return null;
}

function compare(e, s, l, tgt) {
  const g = t => ({ t, c: 'up' }), a = t => ({ t, c: 'down' }), n = t => ({ t, c: 'same' });
  if (!l) return null;
  const T = e.loadType;
  if (isLift(e)) {
    const dw = r2((s.weight || 0) - (l.weight || 0)), dr = (s.reps || 0) - (l.reps || 0);
    if (dw === 0) {
      if (dr > 0) return g(`+${plural(dr, 'rep')}`);
      if (dr < 0) return a(`−${plural(-dr, 'rep')}`);
      if (s.rpe != null && l.rpe != null && s.rpe < l.rpe) return g('= easier');
      return n('=');
    }
    const wt = (dw > 0 ? '+' : '−') + num(Math.abs(dw)) + ' kg';
    const rt = dr === 0 ? '' : `, ${dr > 0 ? '+' : '−'}${plural(Math.abs(dr), 'rep')}`;
    if (dw > 0 && (dr >= 0 || (tgt?.lo != null && (s.reps || 0) >= tgt.lo))) return g(wt + rt);
    if (dw < 0 && dr <= 0) return a(wt + rt);
    return e1rmRaw(s.weight, s.reps) > e1rmRaw(l.weight, l.reps) ? g(wt + rt) : a(wt + rt);
  }
  if (T === 'reps') { const d = (s.reps || 0) - (l.reps || 0); return d > 0 ? g(`+${plural(d, 'rep')}`) : d < 0 ? a(`−${plural(-d, 'rep')}`) : n('='); }
  if (T === 'time') { const d = (s.sec || 0) - (l.sec || 0); return d > 0 ? g(`+${d} s`) : d < 0 ? a(`−${-d} s`) : n('='); }
  if (T === 'distance') {
    if (!s.km || !s.sec || !l.km || !l.sec) return null;
    const d = Math.round(s.sec / s.km - l.sec / l.km);
    return d < 0 ? g(`${fmtDur(-d)} /km faster`) : d > 0 ? a(`${fmtDur(d)} /km slower`) : n('same pace');
  }
  return null;
}

// Weekly sets per muscle: 1 for the primary, 0.5 for each secondary; Monday to Sunday; lifts, reps and holds only.
function weekSets(ws) {
  const we = addDays(ws, 7), m = {};
  MUSCLES.forEach(x => m[x] = { total: 0, by: {} });
  const all = S.workouts.concat(S.active ? [S.active] : []);
  for (const w of all) {
    if (w.startedAt < ws || w.startedAt >= we) continue;
    for (const it of w.items) {
      const e = ex(it.ex);
      if (!e.primary || e.loadType === 'distance' || e.loadType === 'check') continue;
      const n = working(it).length; if (!n) continue;
      const add = (mu, k) => { if (!m[mu]) m[mu] = { total: 0, by: {} }; m[mu].total += n * k; m[mu].by[e.id] = (m[mu].by[e.id] || 0) + n * k; };
      add(e.primary, 1); (e.secondary || []).forEach(mu => add(mu, 0.5));
    }
  }
  return m;
}

function workoutStats(w) {
  let vol = 0, sets = 0;
  w.items.forEach(it => { const e = ex(it.ex); working(it).forEach(s => { sets++; if (isLift(e)) vol += (s.weight || 0) * (s.reps || 0) * (it.tgt?.perSide || e.unilateral ? 2 : 1); }); });
  const mins = Math.round(((w.endedAt || Date.now()) - w.startedAt) / 60000);
  return { vol: Math.round(vol), sets, mins };
}

// Personal records per exercise from a list of sets.
function bests(e, sets) {
  const b = { heavy: 0, e1: 0, reps: 0, sec: 0, pace: Infinity, repsAt: {} };
  sets.forEach(s => {
    b.heavy = Math.max(b.heavy, s.weight || 0); b.e1 = Math.max(b.e1, e1rm(s.weight, s.reps));
    b.reps = Math.max(b.reps, s.reps || 0); b.sec = Math.max(b.sec, s.sec || 0);
    if (s.km && s.sec) b.pace = Math.min(b.pace, s.sec / s.km);
    if (isLift(e) && s.weight != null) b.repsAt[s.weight] = Math.max(b.repsAt[s.weight] || 0, s.reps || 0);
  });
  return b;
}
function setsOf(exId, filter) {
  const out = [];
  finished().forEach(w => { if (filter && !filter(w)) return; w.items.forEach(it => { if (it.ex === exId) working(it).forEach(s => out.push(s)); }); });
  return out;
}
function prsIn(w) {
  const hits = [];
  w.items.forEach(it => {
    const e = ex(it.ex), now = working(it); if (!now.length) return;
    const prev = setsOf(it.ex, p => p.startedAt < w.startedAt && p.id !== w.id); if (!prev.length) return;
    const a = bests(e, now), b = bests(e, prev);
    if (isLift(e)) {
      if (a.heavy > b.heavy) hits.push(`${e.name}: heaviest, ${num(a.heavy)} kg`);
      else if (a.e1 > b.e1 + 0.01) hits.push(`${e.name}: best est. 1RM, ${num(Math.round(a.e1 * 2) / 2)} kg`);
      else { const k = Object.keys(a.repsAt).find(x => b.repsAt[x] != null && a.repsAt[x] > b.repsAt[x]); if (k != null) hits.push(`${e.name}: ${a.repsAt[k]} reps at ${num(k)} kg`); }
    } else if (e.loadType === 'reps' && a.reps > b.reps) hits.push(`${e.name}: ${a.reps} reps`);
    else if (e.loadType === 'time' && a.sec > b.sec) hits.push(`${e.name}: ${a.sec} s hold`);
    else if (e.loadType === 'distance' && a.pace < b.pace) hits.push(`${e.name}: fastest pace, ${fmtDur(a.pace)} /km`);
  });
  return hits;
}

// ---------- routing & rendering ----------
const view = () => $('#view');
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function route() { const h = (location.hash || '#/today').slice(2).split('/'); return { name: h[0] || 'today', id: h[1] ? decodeURIComponent(h[1]) : null, sub: h[2] || null }; }
let lastRouteKey = '';
function render() {
  EX = exMap();
  const r = route(); const key = location.hash;
  const v = view(); if (lastRouteKey) UI.scroll[lastRouteKey] = window.scrollY;
  let html;
  try {
    html = ({ today: vToday, active: vActive, edit: vEdit, plan: vPlan, template: vTemplate, exercises: vExercises, pick: vPick,
      exercise: vExercise, exedit: vExEdit, history: vHistory, workout: vSummary, more: vMore, import: vImport }[r.name] || vToday)(r);
  } catch (err) { console.error(err); html = `<div class="pad"><h1>Something went wrong</h1><p class="muted">${esc(err.message)}</p><a class="btn" href="#/today">Back to Today</a></div>`; }
  v.innerHTML = html;
  const tab = { today: 'today', active: 'today', plan: 'plan', template: 'plan', exercises: 'exercises', exercise: 'exercises', exedit: 'exercises', pick: '', history: 'history', workout: 'history', edit: 'history', more: 'more', import: 'more' }[r.name];
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  document.body.classList.toggle('in-workout', r.name === 'active');
  if (key !== lastRouteKey) window.scrollTo(0, UI.scroll[key] || 0);
  lastRouteKey = key;
  afterRender(r);
  tick();
}
function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }
window.addEventListener('hashchange', () => { UI.openMenu = null; render(); });

function afterRender(r) {
  document.querySelectorAll('[data-chart]').forEach(drawChart);
}

// ----- Today -----
function vToday() {
  const tps = S.templates; const next = tps.find(t => t.id === S.settings.next) || tps[0];
  const lastDone = id => { const w = finished().find(w => w.templateId === id); return w ? ago(w.startedAt) : 'not done yet'; };
  const dur = t => t.durMin ? (t.durMax && t.durMax !== t.durMin ? `${t.durMin}–${t.durMax} min` : `${t.durMin} min`) : '';
  let h = '<div class="pad">';
  if (S.active) { const st = workoutStats(S.active); h += `<a class="resume" href="#/active"><span>Resume ${esc(S.active.name)}</span><b data-elapsed>${st.mins} min</b></a>`; }
  const needExport = S.settings.remindExport && S.workouts.length && (!S.settings.lastExport || Date.now() - S.settings.lastExport > 7 * DAY);
  if (needExport) h += `<div class="notice"><span>Your data only lives on this phone. Last backup: ${S.settings.lastExport ? ago(S.settings.lastExport) : 'never'}.</span><button class="btn sm" data-act="export-json">Back up now</button></div>`;
  if (planUpdateAvailable() && !S.settings.planDismissed) h += `<div class="notice plan"><span><b>New 5-day plan ready.</b> Gyms 1 to 5 with your changes. It only replaces the sessions in your plan; every logged workout and set stays as it is.</span>
    <span class="acts"><button class="btn sm" data-act="plan-update" data-confirm="Tap again to update">Update plan</button><button class="btn sm ghostb" data-act="plan-later">Not now</button></span></div>`;
  h += `<h1 class="title">Today</h1>`;
  if (next) h += `<section class="next"><div class="kicker">Next up</div><h2>${esc(next.name)}</h2><p>${esc(next.subtitle)}</p>
    <div class="meta"><span>${dur(next)}</span><span>${plural(next.items.length, 'exercise')}</span><span>Last: ${lastDone(next.id)}</span></div>
    <button class="btn big" data-act="start" data-id="${next.id}" ${S.active ? 'disabled' : ''}>Start ${esc(next.name)}</button></section>`;
  h += `<div class="cards">` + tps.filter(t => t !== next).map(t => `<button class="tcard" data-act="start" data-id="${t.id}" ${S.active ? 'disabled' : ''}><b>${esc(t.name)}</b><span>${esc(t.subtitle)}</span><small>${dur(t)} · ${lastDone(t.id)}</small></button>`).join('') +
    `<button class="tcard ghost" data-act="start-empty" ${S.active ? 'disabled' : ''}><b>Empty workout</b><span>Add exercises as you go</span></button>
     <button class="tcard ghost" data-act="start-run" ${S.active ? 'disabled' : ''}><b>Log a run</b><span>Distance, time, RPE</span></button></div>`;
  h += vWeekPanel();
  return h + '</div>';
}
function vWeekPanel() {
  const ws = addDays(weekStart(Date.now()), 7 * UI.weekOffset);
  const m = weekSets(ws);
  const rows = Object.entries(m).sort((a, b) => a[1].total - b[1].total || a[0].localeCompare(b[0]));
  const max = Math.max(1, ...rows.map(r => r[1].total));
  const total = rows.reduce((a, r) => a + r[1].total, 0);
  const label = UI.weekOffset === 0 ? 'This week' : UI.weekOffset === -1 ? 'Last week' : `Week of ${fmtDate(ws)}`;
  return `<section class="panel week"><div class="ph"><h2>Sets per muscle</h2>
    <div class="weeknav"><button class="icon" data-act="week" data-d="-1" aria-label="Previous week">‹</button><span>${label}</span><button class="icon" data-act="week" data-d="1" aria-label="Next week" ${UI.weekOffset >= 0 ? 'disabled' : ''}>›</button></div></div>
    <p class="muted small">${fmtDate(ws)} to ${fmtDate(addDays(ws, 6))} · working gym sets · secondary muscles count half · fewest first</p>
    ${total ? '' : '<p class="empty">No sets logged this week yet. Finish a set and it shows up here.</p>'}
    <div class="bars">${rows.map(([mu, v]) => `<button class="bar ${UI.openMuscle === mu ? 'open' : ''}" data-act="muscle" data-id="${esc(mu)}">
      <span class="bl">${esc(mu)}</span><span class="bt"><i style="width:${(v.total / max * 100).toFixed(1)}%" ${v.total ? '' : 'hidden'}></i></span><span class="bv">${num(v.total)}</span></button>
      ${UI.openMuscle === mu ? `<div class="bwhy">${Object.entries(v.by).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<span>${esc(ex(id).name)}</span><b>${num(n)}</b>`).join('') || '<span>No sets yet</span>'}</div>` : ''}`).join('')}</div></section>`;
}

// ----- Workout (active or editing a finished one) -----
function vActive() {
  if (!S.active) return `<div class="pad"><h1 class="title">No workout running</h1><p class="muted">Start one from Today.</p><a class="btn" href="#/today">Go to Today</a></div>`;
  return vWorkout(S.active, true);
}
function vEdit(r) {
  const w = S.workouts.find(x => x.id === r.id);
  if (!w) return `<div class="pad"><h1 class="title">Workout not found</h1><a class="btn" href="#/history">History</a></div>`;
  return vWorkout(w, false);
}
function vWorkout(w, live) {
  if (live && !UI.focus) UI.focus = nextFocus(w);
  if (live && UI.focus && !findSet(w, UI.focus)) UI.focus = nextFocus(w);
  const labels = labelsFor(w.items); const gs = groups(w.items);
  const st = workoutStats(w);
  const target = w.durMin ? `${w.durMax && w.durMax !== w.durMin ? w.durMin + '–' + w.durMax : w.durMin} min` : '';
  let h = `<header class="whead"><div><h1>${esc(w.name)}</h1><span class="muted">${live ? `<b data-elapsed>${st.mins} min</b>${target ? ' of ' + target : ''}` : fmtDate(w.startedAt, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
    ${live ? `<button class="btn" data-act="finish" data-confirm="${undoneCount(w) ? `Finish? ${plural(undoneCount(w), 'unticked set')} will be dropped` : 'Tap again to finish'}">Finish</button>`
      : `<a class="btn" href="#/workout/${w.id}">Done</a>`}</header><div class="pad wpad">`;
  if (!live) h += `<p class="notice"><span>Editing a finished workout. Changes save as you go.</span></p>`;
  let sec = null;
  gs.forEach(g => {
    const first = w.items[g[0]];
    if (first.section !== sec) { sec = first.section; if (sec !== 'main') h += `<h3 class="section">${SECTIONS[sec] || sec}${sec === 'circuit' ? ' · alternate exercises each round' : ''}</h3>`; }
    h += `<div class="group ${g.length > 1 ? 'linked' : ''}">` + g.map(i => vItemCard(w, i, labels[i], live)).join('') + `</div>`;
  });
  if (!w.items.length) h += `<p class="empty">No exercises yet.</p>`;
  h += `<div class="row gap"><button class="btn" data-act="add-ex">Add exercise</button></div>
    <label class="field"><span>Workout notes</span><textarea data-wf="notes" rows="2" placeholder="How it went, gym, anything to remember">${esc(w.notes)}</textarea></label>
    ${live ? `<button class="btn danger ghostb" data-act="discard" data-confirm="Discard this workout? Nothing is saved">Discard workout</button>` : ''}</div>`;
  if (live) h += `<footer class="restbar" ${UI.rest ? '' : 'hidden'}><span>Rest</span><b data-rest>0:00</b><button class="btn sm" data-act="rest-add">+30 s</button><button class="btn sm" data-act="rest-skip">Skip</button></footer>`;
  return h;
}
function undoneCount(w) { return w.items.reduce((a, it) => a + it.sets.filter(s => !s.done).length, 0); }

function vItemCard(w, i, label, live) {
  const it = w.items[i], e = ex(it.ex);
  const last = lastSession(it.ex, w.startedAt, w.id);
  const h0 = hint(e, it.tgt, last);
  const side = it.tgt.perSide || e.unilateral;
  const tags = (e.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('') + (e.priority ? '<span class="tag pri">Priority</span>' : '');
  let h = `<section class="card ex-card" id="it-${it.id}"><div class="ch"><span class="lbl">${label}</span><div class="cn"><h3><a href="#/exercise/${encodeURIComponent(e.id)}">${esc(e.name)}</a></h3>
    <div class="sub">${esc(targetText(e, it.tgt))}${side && e.loadType !== 'check' ? ' <span class="side">each side</span>' : ''}${tags}</div></div>
    <button class="icon" data-act="menu" data-id="${it.id}" aria-label="Exercise options">⋯</button></div>`;
  if (it.options && it.options.length > 1) h += `<div class="alts">${it.options.map(o => `<button class="chip ${o === it.ex ? 'on' : ''}" data-act="alt" data-id="${it.id}" data-ex="${esc(o)}">${esc(ex(o).name)}</button>`).join('<span class="or">or</span>')}</div>`;
  if (UI.openMenu === it.id) h += `<div class="menu">
      <button class="btn sm" data-act="swap" data-id="${it.id}">Swap exercise</button>
      <button class="btn sm" data-act="item-up" data-id="${it.id}">Move up</button>
      <button class="btn sm" data-act="item-down" data-id="${it.id}">Move down</button>
      <button class="btn sm" data-act="item-ss" data-id="${it.id}">${it.ss ? 'Unlink from superset' : 'Superset with previous'}</button>
      <button class="btn sm danger" data-act="item-remove" data-id="${it.id}">Remove</button>
      <label class="field"><span>Note for this exercise</span><input data-if="notes" data-id="${it.id}" value="${esc(it.notes)}" placeholder="e.g. seat height 4"></label></div>`;
  else if (it.notes) h += `<p class="note">${esc(it.notes)}</p>`;
  if (e.loadType === 'check') {
    h += `<div class="checks">${(it.checklist || []).map((c, k) => `<label class="check"><input type="checkbox" data-act="checkitem" data-id="${it.id}" data-k="${k}" ${c.done ? 'checked' : ''}><span>${esc(c.label)}</span></label>`).join('')}</div></section>`;
    return h;
  }
  if (last) h += `<p class="last">Last: ${fmtDate(last.w.startedAt)} · ${esc(setText(e, topSet(e, last.sets)))}${rpeText(topSet(e, last.sets))}${last.sets.length > 1 ? ` · ${last.sets.length} sets` : ''}</p>`;
  else h += `<p class="last">First time logging this one.</p>`;
  if (h0 && !w.endedAt) h += `<p class="hint ${h0.kind}">${esc(h0.text)}</p>`;
  const cols = colsFor(e);
  h += `<div class="sets c${cols.length}${e.loadType === 'distance' ? ' dist' : ''}"><div class="srow head"><span>Set</span><span>Last</span>${cols.map(c => `<span>${c.head}</span>`).join('')}<span></span></div>`;
  let wi = 0;
  it.sets.forEach((s, k) => {
    const isW = s.warmup; const idx = isW ? 'W' : String(++wi);
    const ls = last && !isW ? last.sets[Math.min(wi - 1, last.sets.length - 1)] : null;
    const lsShown = e.loadType === 'distance' ? lastRun(s.km, w.startedAt, w.id) : ls;
    const b = s.done && !isW ? compare(e, s, lsShown, it.tgt) : null;
    const foc = live && UI.focus === s.id;
    h += `<div class="srow ${s.done ? 'done' : ''} ${foc ? 'focus' : ''} ${isW ? 'warm' : ''}" data-set="${s.id}">
      <button class="sn" data-act="focus" data-id="${s.id}" aria-label="Set options">${idx}</button>
      <span class="lc">${lsShown ? `<span>${esc(setText(e, lsShown, true))}${lsShown.rpe != null ? `<small>@${lsShown.rpe}</small>` : ''}</span>` : '<span class="muted">–</span>'}${b ? `<em class="badge ${b.c}">${esc(b.t)}</em>` : ''}</span>
      ${cols.map(c => `<input class="in" data-sf="${c.f}" data-id="${s.id}" inputmode="${c.mode}" value="${esc(c.get(s))}" aria-label="${c.head}" autocomplete="off">`).join('')}
      <button class="tick" data-act="tick" data-id="${s.id}" aria-label="${s.done ? 'Untick set' : 'Tick set'}">${s.done ? '✓' : ''}</button></div>`;
    if (foc || (!live && UI.focus === s.id)) h += vSetTools(e, s, cols);
    else if (s.done && s.rpe != null) h += '';
  });
  h += `</div><div class="row"><button class="btn sm ghostb" data-act="add-set" data-id="${it.id}">Add set</button>${side ? '<span class="muted small">One entry means each side did it</span>' : ''}</div></section>`;
  return h;
}
function colsFor(e) {
  const kg = { f: 'weight', head: e.loadType === 'added' ? '+kg' : 'kg', mode: 'decimal', get: s => s.weight ?? '' };
  const reps = { f: 'reps', head: 'Reps', mode: 'numeric', get: s => s.reps ?? '' };
  switch (e.loadType) {
    case 'weight': case 'added': return [kg, reps];
    case 'reps': return [reps];
    case 'time': return [{ f: 'sec', head: 'Sec', mode: 'numeric', get: s => s.sec ?? '' }];
    case 'distance': return [{ f: 'km', head: 'km', mode: 'decimal', get: s => s.km ?? '' }, { f: 'dur', head: 'Time', mode: 'text', get: s => s.sec != null ? fmtDur(s.sec) : '' }];
    default: return [];
  }
}
function vSetTools(e, s, cols) {
  const step = e.step || 2.5;
  let h = `<div class="stools" data-for="${s.id}">`;
  if (isLift(e)) h += `<div class="steps"><span>kg</span><button class="btn sm" data-act="step" data-id="${s.id}" data-f="weight" data-d="${-step}">−${num(step)}</button><button class="btn sm" data-act="step" data-id="${s.id}" data-f="weight" data-d="${step}">+${num(step)}</button>
    <span>reps</span><button class="btn sm" data-act="step" data-id="${s.id}" data-f="reps" data-d="-1">−1</button><button class="btn sm" data-act="step" data-id="${s.id}" data-f="reps" data-d="1">+1</button></div>`;
  else if (e.loadType === 'reps') h += `<div class="steps"><span>reps</span><button class="btn sm" data-act="step" data-id="${s.id}" data-f="reps" data-d="-1">−1</button><button class="btn sm" data-act="step" data-id="${s.id}" data-f="reps" data-d="1">+1</button></div>`;
  else if (e.loadType === 'time') h += `<div class="steps"><span>sec</span><button class="btn sm" data-act="step" data-id="${s.id}" data-f="sec" data-d="-5">−5</button><button class="btn sm" data-act="step" data-id="${s.id}" data-f="sec" data-d="5">+5</button></div>`;
  h += `<div class="rpe"><span>RPE</span>${RPES.map(r => `<button class="chip ${s.rpe === r ? 'on' : ''}" data-act="rpe" data-id="${s.id}" data-v="${r}">${r}</button>`).join('')}</div>
    <div class="row"><label class="check sm"><input type="checkbox" data-act="warmup" data-id="${s.id}" ${s.warmup ? 'checked' : ''}><span>Warm-up</span></label>
    <input class="in wide" data-sf="note" data-id="${s.id}" value="${esc(s.note || '')}" placeholder="Set note">
    <button class="btn sm danger ghostb" data-act="del-set" data-id="${s.id}">Delete set</button></div></div>`;
  return h;
}

// ----- Summary -----
function vSummary(r) {
  const w = S.workouts.find(x => x.id === r.id);
  if (!w) return `<div class="pad"><h1 class="title">Workout not found</h1><a class="btn" href="#/history">History</a></div>`;
  const st = workoutStats(w), prs = prsIn(w);
  const target = w.durMin ? ` of ${w.durMax && w.durMax !== w.durMin ? w.durMin + '–' + w.durMax : w.durMin}` : '';
  let h = `<div class="pad"><a class="back" href="#/history">‹ History</a><h1 class="title">${esc(w.name)}</h1>
    <p class="muted">${fmtDate(w.startedAt, { weekday: 'long', day: 'numeric', month: 'long' })}${w.subtitle ? ' · ' + esc(w.subtitle) : ''}</p>
    <div class="stats"><div><b>${st.mins}</b><span>min${target}</span></div><div><b>${st.sets}</b><span>working sets</span></div><div><b>${st.vol.toLocaleString('en-AU')}</b><span>kg volume</span></div><div><b>${prs.length}</b><span>${prs.length === 1 ? 'PR' : 'PRs'}</span></div></div>`;
  if (prs.length) h += `<section class="panel prs"><h2>Personal records</h2><ul>${prs.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`;
  h += `<section class="panel"><h2>Exercises</h2>`;
  w.items.forEach(it => {
    const e = ex(it.ex), ws = working(it), last = lastSession(it.ex, w.startedAt, w.id);
    if (e.loadType === 'check') { h += `<div class="sumex"><b>${esc(e.name)}</b><span class="muted">${(it.checklist || []).filter(c => c.done).length} of ${(it.checklist || []).length} done</span></div>`; return; }
    h += `<div class="sumex"><b><a href="#/exercise/${encodeURIComponent(e.id)}">${esc(e.name)}</a></b><div class="sumsets">${ws.map((s, k) => {
      const l = e.loadType === 'distance' ? lastRun(s.km, w.startedAt, w.id) : last ? last.sets[Math.min(k, last.sets.length - 1)] : null;
      const b = compare(e, s, l, it.tgt);
      return `<span>${esc(setText(e, s))}${rpeText(s)}${b ? ` <em class="badge ${b.c}">${esc(b.t)}</em>` : ''}</span>`;
    }).join('') || '<span class="muted">No sets logged</span>'}</div></div>`;
  });
  h += `</section>`;
  if (w.notes) h += `<section class="panel"><h2>Notes</h2><p>${esc(w.notes)}</p></section>`;
  const m = weekSets(weekStart(w.startedAt));
  const rows = Object.entries(m).filter(x => x[1].total > 0).sort((a, b) => b[1].total - a[1].total);
  if (rows.length) h += `<section class="panel"><h2>That week so far</h2><div class="weekmini">${rows.map(([mu, v]) => `<span>${esc(mu)} <b>${num(v.total)}</b></span>`).join('')}</div></section>`;
  h += `<div class="row gap"><a class="btn" href="#/edit/${w.id}">Edit workout</a><button class="btn danger ghostb" data-act="del-workout" data-id="${w.id}" data-confirm="Delete this workout for good?">Delete</button></div></div>`;
  return h;
}

// ----- History -----
function vHistory() {
  const all = finished(), ws = all.slice(0, UI.histN || 60);
  let h = `<div class="pad"><h1 class="title">History</h1>`;
  if (!ws.length) return h + `<p class="empty">Finished workouts appear here, newest first.</p></div>`;
  let wk = null;
  ws.forEach(w => {
    const k = weekStart(w.startedAt);
    if (k !== wk) { wk = k; h += `<h3 class="section">Week of ${fmtDate(k)}</h3>`; }
    const st = workoutStats(w), prs = prsIn(w).length;
    h += `<a class="hrow" href="#/workout/${w.id}"><div><b>${esc(w.name)}</b><span>${fmtDate(w.startedAt, { weekday: 'short', day: 'numeric', month: 'short' })} · ${st.mins} min · ${plural(st.sets, 'set')}${st.vol ? ' · ' + st.vol.toLocaleString('en-AU') + ' kg' : ''}</span></div>${prs ? `<em class="badge up">${prs} PR</em>` : ''}</a>`;
  });
  if (all.length > ws.length) h += `<div class="row gap"><button class="btn ghostb" data-act="hist-more">Show older (${all.length - ws.length} more)</button></div>`;
  return h + '</div>';
}

// ----- Exercises -----
function exList(onPick) {
  const lastDone = {};
  finished().slice().reverse().forEach(w => w.items.forEach(it => { if (working(it).length || (it.checklist || []).some(c => c.done)) lastDone[it.ex] = w.startedAt; }));
  const q = UI.q.trim().toLowerCase();
  let list = S.exercises.filter(e => (UI.showArchived || !e.archived) && (!q || e.name.toLowerCase().includes(q) || (e.primary || '').includes(q))
    && (!UI.group || (UI.group === 'cardio' ? e.loadType === 'distance' : MUSCLE_GROUPS[e.primary] === UI.group)) && (!UI.equip || e.equipment === UI.equip));
  const recent = list.filter(e => lastDone[e.id]).sort((a, b) => lastDone[b.id] - lastDone[a.id]).slice(0, 6);
  const rest = list.filter(e => !recent.includes(e)).sort((a, b) => a.name.localeCompare(b.name));
  const row = e => `<button class="exrow" data-act="${onPick ? 'pick' : 'open-ex'}" data-id="${esc(e.id)}"><div><b>${esc(e.name)}</b><span>${esc(e.primary || (e.loadType === 'distance' ? 'cardio' : 'mobility'))} · ${esc(e.equipment)}${e.archived ? ' · archived' : ''}</span></div><small>${lastDone[e.id] ? ago(lastDone[e.id]) : ''}</small></button>`;
  return (recent.length && !q ? `<h3 class="section">Recent</h3>${recent.map(row).join('')}<h3 class="section">A to Z</h3>` : '') + (recent.length && !q ? rest : list.sort((a, b) => a.name.localeCompare(b.name))).map(row).join('')
    + (list.length ? '' : `<p class="empty">No exercise matches. Create it below.</p>`);
}
function exFilters() {
  const gs = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio'];
  return `<input class="search" id="exq" type="search" placeholder="Search exercises" value="${esc(UI.q)}" autocomplete="off">
    <div class="chips">${gs.map(g => `<button class="chip ${UI.group === g ? 'on' : ''}" data-act="fgroup" data-id="${g}">${g}</button>`).join('')}</div>
    <div class="row"><select id="exequip" aria-label="Equipment"><option value="">All equipment</option>${EQUIPMENT.map(x => `<option ${UI.equip === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <label class="check sm"><input type="checkbox" data-act="farch" ${UI.showArchived ? 'checked' : ''}><span>Show archived</span></label></div>`;
}
function vExercises() {
  return `<div class="pad"><h1 class="title">Exercises</h1>${exFilters()}<div id="exlist">${exList(false)}</div>
    <a class="btn" href="#/exedit/new">Create exercise</a></div>`;
}
function vPick() {
  if (!UI.pick) return vExercises();
  return `<div class="pad"><a class="back" href="${UI.pick.back}">‹ Cancel</a><h1 class="title">${esc(UI.pick.title)}</h1>${exFilters()}<div id="exlist">${exList(true)}</div>
    <a class="btn" href="#/exedit/new">Create exercise</a></div>`;
}
function vExercise(r) {
  const e = EX[r.id]; if (!e) return `<div class="pad"><h1 class="title">Exercise not found</h1><a class="btn" href="#/exercises">Exercises</a></div>`;
  const sessions = [];
  finished().forEach(w => w.items.forEach(it => { if (it.ex === e.id && (working(it).length || it.checklist)) sessions.push({ w, it, sets: working(it) }); }));
  const all = sessions.flatMap(x => x.sets); const b = bests(e, all);
  let h = `<div class="pad"><a class="back" href="#/exercises">‹ Exercises</a><h1 class="title">${esc(e.name)}</h1>
    <p class="muted">${esc([e.primary, ...(e.secondary || []).map(x => x + ' (½)')].filter(Boolean).join(', ') || (e.loadType === 'distance' ? 'cardio' : 'mobility'))} · ${esc(e.equipment)} · ${esc(LOAD_TYPES[e.loadType])}${isLift(e) ? ` · steps of ${num(e.step)} kg` : ''}${e.unilateral ? ' · each side' : ''}</p>
    ${e.notes ? `<p class="note">${esc(e.notes)}</p>` : ''}`;
  if (all.length) {
    const prs = isLift(e) ? [[num(b.heavy) + ' kg', 'heaviest'], [b.e1 ? num(Math.round(b.e1 * 2) / 2) + ' kg' : '–', 'best est. 1RM'], [b.reps, 'most reps']]
      : e.loadType === 'reps' ? [[b.reps, 'most reps']] : e.loadType === 'time' ? [[b.sec + ' s', 'longest hold']] : e.loadType === 'distance' ? [[fmtDur(b.pace) + ' /km', 'fastest pace']] : [];
    h += `<div class="stats">${prs.map(p => `<div><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')}<div><b>${sessions.length}</b><span>sessions</span></div></div>`;
    if (sessions.length >= 2 && e.loadType !== 'check') h += `<section class="panel"><h2>${isLift(e) ? 'Best estimated 1RM per session' : e.loadType === 'time' ? 'Longest hold per session' : e.loadType === 'distance' ? 'Pace per run' : 'Most reps per session'}</h2><div class="fig" data-chart="${esc(e.id)}"></div></section>`;
    if (isLift(e)) { const ks = Object.keys(b.repsAt).map(Number).sort((x, y) => y - x).slice(0, 8); h += `<section class="panel"><h2>Rep records by weight</h2><div class="weekmini">${ks.map(k => `<span>${num(k)} kg <b>${b.repsAt[k]}</b></span>`).join('')}</div></section>`; }
  } else h += `<p class="empty">No sets logged yet. Records and history show here once you do.</p>`;
  if (sessions.length) h += `<section class="panel"><h2>History</h2>${sessions.map(x => `<a class="hrow" href="#/workout/${x.w.id}"><div><b>${fmtDate(x.w.startedAt, { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' })}</b><span>${x.sets.map(s => esc(setText(e, s)) + rpeText(s)).join(' · ') || 'checklist'}</span></div></a>`).join('')}</section>`;
  return h + `<div class="row gap"><a class="btn" href="#/exedit/${encodeURIComponent(e.id)}">Edit exercise</a></div></div>`;
}
function vExEdit(r) {
  const isNew = r.id === 'new';
  const e = isNew ? { id: '', name: UI.q || '', loadType: 'weight', equipment: 'barbell', primary: 'chest', secondary: [], unilateral: false, tags: [], step: 2.5, priority: false, notes: '', archived: false } : EX[r.id];
  if (!e) return `<div class="pad"><h1 class="title">Exercise not found</h1></div>`;
  return `<div class="pad"><a class="back" href="${isNew ? 'javascript:history.back()' : '#/exercise/' + encodeURIComponent(e.id)}">‹ Back</a><h1 class="title">${isNew ? 'New exercise' : 'Edit exercise'}</h1>
    <form id="exform" data-id="${esc(e.id)}">
    <label class="field"><span>Name</span><input name="name" id="f-name" required value="${esc(e.name)}"></label>
    <div class="two"><label class="field"><span>Logged as</span><select name="loadType" id="f-load">${Object.entries(LOAD_TYPES).map(([k, v]) => `<option value="${k}" ${e.loadType === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="field"><span>Equipment</span><select name="equipment" id="f-equip">${EQUIPMENT.map(x => `<option ${e.equipment === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <div class="two"><label class="field"><span>Main muscle</span><select name="primary" id="f-primary"><option value="">none (not counted)</option>${MUSCLES.map(m => `<option ${e.primary === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label class="field"><span>Weight step (kg)</span><input name="step" id="f-step" inputmode="decimal" value="${esc(e.step)}"></label></div>
    <fieldset class="field"><legend>Secondary muscles (count half a set)</legend><div class="chips">${MUSCLES.map(m => `<label class="chip cb"><input type="checkbox" name="secondary" value="${m}" ${(e.secondary || []).includes(m) ? 'checked' : ''}><span>${m}</span></label>`).join('')}</div></fieldset>
    <label class="field"><span>Tags, comma separated</span><input name="tags" id="f-tags" value="${esc((e.tags || []).join(', '))}" placeholder="Longevity"></label>
    <label class="check"><input type="checkbox" name="unilateral" ${e.unilateral ? 'checked' : ''}><span>One side at a time (an entry means each side did it)</span></label>
    <label class="check"><input type="checkbox" name="priority" ${e.priority ? 'checked' : ''}><span>Priority to progress</span></label>
    ${isNew ? '' : `<label class="check"><input type="checkbox" name="archived" ${e.archived ? 'checked' : ''}><span>Archived (hidden from lists, history kept)</span></label>`}
    <label class="field"><span>Notes</span><textarea name="notes" id="f-notes" rows="2">${esc(e.notes)}</textarea></label>
    <div class="row gap"><button class="btn big" type="submit">Save</button></div></form></div>`;
}

// ----- Plan (templates) -----
function vPlan() {
  const tps = S.templates;
  return `<div class="pad"><h1 class="title">Plan</h1><p class="muted">Your sessions in rotation order. "Next up" on Today follows this order. Everything here is editable.</p>
    ${tps.map((t, i) => `<div class="card tplrow"><a href="#/template/${t.id}"><b>${esc(t.name)}</b><span>${esc(t.subtitle)} · ${plural(t.items.length, 'exercise')}</span></a>
      <div class="row">${S.settings.next === t.id ? '<span class="tag pri">Next up</span>' : `<button class="btn sm ghostb" data-act="set-next" data-id="${t.id}">Make next</button>`}
      <button class="icon" data-act="tpl-up" data-id="${t.id}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="icon" data-act="tpl-down" data-id="${t.id}" ${i === tps.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button></div></div>`).join('')}
    ${tps.length ? '' : '<p class="empty">No sessions in your plan. Add one below.</p>'}
    ${planUpdateAvailable() ? `<div class="notice plan"><span>A new 5-day plan (Gyms 1 to 5) is available. Logged workouts are not affected.</span><button class="btn sm" data-act="plan-update" data-confirm="Tap again to update">Switch to it</button></div>` : ''}
    ${S.planBackup ? `<p class="muted small">Plan updated ${ago(S.planBackup.at)}. Your previous sessions are saved.</p><div class="row gap"><button class="btn sm ghostb" data-act="plan-undo" data-confirm="Tap again to go back">Go back to my previous plan</button></div>` : ''}
    <div class="row gap"><button class="btn" data-act="tpl-new">Add session</button></div></div>`;
}
function vTemplate(r) {
  const t = S.templates.find(x => x.id === r.id);
  if (!t) return `<div class="pad"><h1 class="title">Session not found</h1><a class="btn" href="#/plan">Plan</a></div>`;
  const labels = labelsFor(t.items);
  let h = `<div class="pad"><a class="back" href="#/plan">‹ Plan</a><h1 class="title">${esc(t.name)}</h1>
    <div class="two"><label class="field"><span>Name</span><input data-tf="name" value="${esc(t.name)}"></label><label class="field"><span>Focus</span><input data-tf="subtitle" value="${esc(t.subtitle)}"></label></div>
    <div class="two"><label class="field"><span>Target minutes (from)</span><input data-tf="durMin" inputmode="numeric" value="${esc(t.durMin ?? '')}"></label><label class="field"><span>Target minutes (to)</span><input data-tf="durMax" inputmode="numeric" value="${esc(t.durMax ?? '')}"></label></div>`;
  t.items.forEach((it, i) => {
    const e = ex(it.ex), isTime = e.loadType === 'time', isCheck = e.loadType === 'check';
    h += `<section class="card titem ${it.ss ? 'ssd' : ''}"><div class="ch"><span class="lbl">${labels[i]}</span><div class="cn"><h3>${esc(e.name)}</h3><div class="sub">${esc(targetText(e, Object.assign({}, it)))}</div></div>
      <button class="icon" data-act="ti-up" data-id="${it.id}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="icon" data-act="ti-down" data-id="${it.id}" ${i === t.items.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button></div>
      <div class="alts">${[it.ex, ...(it.alts || [])].map((o, k) => `<span class="chip on">${esc(ex(o).name)}${k ? `<button class="x" data-act="ti-alt-del" data-id="${it.id}" data-k="${k - 1}" aria-label="Remove option">×</button>` : ''}</span>`).join('<span class="or">or</span>')}
        <button class="chip" data-act="ti-alt-add" data-id="${it.id}">+ or…</button></div>
      <div class="grid4">
        ${isCheck ? '' : `<label class="field"><span>${it.section === 'circuit' ? 'Rounds' : 'Sets'}</span><input data-tif="sets" data-id="${it.id}" inputmode="numeric" value="${esc(it.sets)}"></label>
        <label class="field"><span>${isTime ? 'Sec from' : 'Reps from'}</span><input data-tif="lo" data-id="${it.id}" inputmode="numeric" value="${esc(it.lo ?? '')}"></label>
        <label class="field"><span>${isTime ? 'Sec to' : 'Reps to'}</span><input data-tif="hi" data-id="${it.id}" inputmode="numeric" value="${esc(it.hi ?? '')}"></label>`}
        <label class="field"><span>Rest (s)</span><input data-tif="rest" data-id="${it.id}" inputmode="numeric" value="${esc(it.rest ?? '')}"></label>
        <label class="field"><span>Section</span><select data-tif="section" data-id="${it.id}">${Object.entries(SECTIONS).map(([k, v]) => `<option value="${k}" ${it.section === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      </div>
      ${isCheck ? `<label class="field"><span>Checklist, one item per line</span><textarea data-tif="checklist" data-id="${it.id}" rows="4">${esc((it.checklist || []).join('\n'))}</textarea></label>` : ''}
      <div class="row"><label class="check sm"><input type="checkbox" data-act="ti-ss" data-id="${it.id}" ${it.ss ? 'checked' : ''} ${i === 0 ? 'disabled' : ''}><span>Superset with previous</span></label>
      ${isCheck ? '' : `<label class="check sm"><input type="checkbox" data-act="ti-side" data-id="${it.id}" ${it.perSide ? 'checked' : ''}><span>Per side</span></label>`}
      <button class="btn sm ghostb" data-act="ti-swap" data-id="${it.id}">Change exercise</button><button class="btn sm danger ghostb" data-act="ti-del" data-id="${it.id}">Remove</button></div></section>`;
  });
  h += `<div class="row gap"><button class="btn" data-act="ti-add" data-id="${t.id}">Add exercise</button></div>
    <div class="row gap"><button class="btn ghostb" data-act="tpl-dup" data-id="${t.id}">Duplicate session</button><button class="btn danger ghostb" data-act="tpl-del" data-id="${t.id}" data-confirm="Delete ${esc(t.name)}? Past workouts stay">Delete session</button></div></div>`;
  return h;
}

// ----- More -----
function vMore() {
  const bw = S.bodyweight.slice().sort((a, b) => b.t - a.t);
  return `<div class="pad"><h1 class="title">More</h1>
    <section class="panel"><h2>Bodyweight</h2><form id="bwform" class="row"><input class="in wide" id="bwkg" inputmode="decimal" placeholder="kg" aria-label="Bodyweight in kg"><button class="btn" type="submit">Add</button></form>
      ${bw.length >= 2 ? `<div class="fig sm" data-chart="__bw"></div>` : ''}
      ${bw.slice(0, 8).map(x => `<div class="kv"><span>${fmtDate(x.t, { weekday: 'short', day: 'numeric', month: 'short' })}</span><b>${num(x.kg)} kg</b><button class="icon" data-act="bw-del" data-id="${x.t}" aria-label="Delete">×</button></div>`).join('') || '<p class="empty">No entries yet.</p>'}</section>
    <section class="panel"><h2>Backup</h2><p class="muted small">Everything is stored only on this phone. Export a copy now and then, and keep it in Drive or email it to yourself. Last export: ${S.settings.lastExport ? ago(S.settings.lastExport) : 'never'}.</p>
      <div class="row gap"><button class="btn" data-act="export-json">Export backup (JSON)</button><button class="btn ghostb" data-act="export-csv">Export sets (CSV)</button></div>
      <label class="btn ghostb file">Restore from backup<input type="file" id="restore" accept="application/json,.json"></label>
      <label class="check sm"><input type="checkbox" data-act="remind" ${S.settings.remindExport ? 'checked' : ''}><span>Remind me weekly to back up</span></label></section>
    <section class="panel"><h2>Import from previous app</h2><p class="muted small">Bring in your workout history from your old app's export (.xlsx or .csv, one row per set). You see a preview first, and nothing is saved until you confirm. Workouts already in this app are never changed.</p>
      <label class="btn ghostb file">${UI.impBusy ? 'Reading file…' : 'Choose export file'}<input type="file" id="import-file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label></section>
    <section class="panel"><h2>About</h2><p class="muted small">Workout tracker ${APP_VERSION}. Storage: ${{ idb: 'on this phone (IndexedDB)', local: 'on this phone (local storage)', memory: 'not available here, nothing will be kept after closing' }[Store.mode]}${UI.persisted === true ? ', protected from automatic clearing' : ''}. ${S.workouts.length} workouts, ${S.exercises.length} exercises.</p>
      <p class="muted small">Install: in Chrome, open the menu and tap "Add to home screen" or "Install app".</p>
      <button class="btn danger ghostb" data-act="reset" data-confirm="Erase all data on this phone? Export first">Erase all data</button></section></div>`;
}

// ----- Import from previous app -----
// Old-app names that are the same movement and equipment as an exercise already in the library.
const IMPORT_ALIASES = {
  'plank': 'plank', 'face pull': 'face-pull', 'lateral raise dumbbell': 'lateral-raise', 'bench press barbell': 'bench-press',
  'incline bench press barbell': 'incline-bench', 'overhead press barbell': 'overhead-press', 'bent over row barbell': 'barbell-row',
  'squat barbell': 'back-squat', 'bench press dumbbell': 'db-bench', 'incline bench press dumbbell': 'incline-db-press',
  'shoulder press dumbbell': 'db-shoulder-press', 'bicep curl barbell': 'barbell-curl', 'bicep curl cable': 'cable-curl',
  'triceps pushdown': 'triceps-pushdown', 'skullcrusher barbell': 'skull-crusher', 'shrug dumbbell': 'shrug',
  'standing calf raise machine': 'standing-calf-raise', 'leg extension machine': 'leg-extension', 'seated calf raise': 'seated-calf-raise',
  'seated calf raise machine': 'seated-calf-raise', 'hip adduction machine': 'hip-adduction', 'hip abduction machine': 'hip-abduction',
  'lat pulldown cable': 'lat-pulldown', 'chin up': 'chin-up', 'pull up': 'pull-up', 'push up': 'push-up',
  'bulgarian split squat dumbbell': 'bulgarian-split-squat', 'lying leg curl machine': 'leg-curl', 'leg press machine': 'leg-press',
  'hip thrust barbell': 'hip-thrust', 'deadlift barbell': 'deadlift', 'romanian deadlift barbell': 'romanian-deadlift',
  'goblet squat': 'goblet-squat', 'hammer curl dumbbell': 'hammer-curl', 'dumbbell row': 'single-arm-db-row',
  'seated cable row v grip cable': 'seated-cable-row', 'treadmill': 'run', 'running': 'run', 'run': 'run'
};
const normName = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function autoMatch(name) {
  const k = normName(name);
  const byName = S.exercises.find(e => normName(e.name) === k || (e.importNames || []).some(x => normName(x) === k));
  if (byName) return byName.id;
  const a = IMPORT_ALIASES[k]; return a && EX[a] ? a : '__new';
}
async function readImport(file) {
  if (!file) return;
  UI.impBusy = true; rerender();
  try {
    const data = await WTImport.read(file);
    if (!data.workouts.length) throw new Error('no workouts found in this file');
    const map = {}; data.exercises.forEach(x => map[x.name] = autoMatch(x.name));
    UI.imp = { data, map, overlap: false, showAll: false };
    UI.impBusy = false; go('#/import');
  } catch (e) { UI.impBusy = false; rerender(); toast('Could not read file: ' + e.message); }
}
// Sorts each workout in the file into new / already imported / on a day already logged here. Pure: changes nothing.
function importPlan() {
  const imp = UI.imp, keys = new Set(), days = new Set();
  S.workouts.forEach(w => { if (w.importKey) keys.add(w.importKey); else days.add(startOfDay(w.startedAt)); });
  const out = { add: [], dup: [], overlap: [], empty: 0, sets: 0, exUsed: new Set() };
  imp.data.workouts.forEach(w => {
    if (keys.has(w.key)) { out.dup.push(w); return; }
    const items = w.items.filter(it => imp.map[it.name] !== '__skip' && it.sets.length);
    if (!items.length) { out.empty++; return; }
    if (days.has(startOfDay(w.start))) { out.overlap.push(w); if (!imp.overlap) return; }
    out.add.push(w); items.forEach(it => { out.sets += it.sets.length; out.exUsed.add(it.name); });
  });
  return out;
}
function applyImport() {
  const imp = UI.imp; if (!imp) return;
  const plan = importPlan(); if (!plan.add.length) return;
  snapshot('import');
  const info = {}; imp.data.exercises.forEach(x => info[x.name] = x);
  const ids = {};
  plan.exUsed.forEach(name => {
    const m = imp.map[name];
    if (m && m !== '__new' && EX[m]) { ids[name] = m; return; }
    const g = info[name].guess;
    let id = 'imp-' + (normName(name).replace(/ /g, '-') || 'ex'); if (EX[id]) id += '-' + uid().slice(-4);
    const e = { id, name, loadType: g.loadType, equipment: g.equipment, primary: g.primary, secondary: [], unilateral: g.unilateral, tags: ['Imported'],
      step: g.step, priority: false, custom: true, archived: false, notes: g.notes || '', importNames: [name] };
    S.exercises.push(e); EX[id] = e; ids[name] = id;
  });
  const fresh = new Set(Object.values(ids).filter(id => id.startsWith('imp-')));
  plan.add.forEach(w => {
    const items = w.items.filter(it => ids[it.name]).map((it, i, arr) => {
      const e = ex(ids[it.name]);
      const sets = it.sets.map(r => {
        const timed = !r.reps && (r.sec || r.km);
        const note = r.type === 'dropset' ? 'drop set' : r.type === 'failure' ? 'to failure' : '';
        return { id: uid(), done: true, doneAt: null, warmup: r.type === 'warmup', rpe: r.rpe, weight: timed ? null : r.kg, reps: timed ? null : r.reps,
          sec: r.sec, km: r.km, note };
      });
      return { id: uid(), tid: null, ex: e.id, options: [e.id], ss: !!(it.ssId && i > 0 && arr[i - 1].ssId === it.ssId), section: 'main',
        tgt: { sets: sets.length, lo: null, hi: null, perSide: false, rest: 90, section: 'main' }, notes: it.notes, checklist: null, sets };
    });
    const end = w.end && w.end > w.start ? w.end : w.start + 3600e3;
    S.workouts.push({ id: 'imp-' + uid(), name: w.title, subtitle: '', templateId: null, startedAt: w.start, endedAt: end, notes: w.notes,
      durMin: null, durMax: null, items, importKey: w.key, importedFrom: imp.data.fileName });
  });
  S.settings.lastImport = { at: Date.now(), workouts: plan.add.length, sets: plan.sets, exercisesAdded: fresh.size };
  UI.imp = null; flush(); EX = exMap(); go('#/history');
  toast(`Imported ${plural(plan.add.length, 'workout')} and ${plural(fresh.size, 'new exercise')}`, true);
}
function vImport() {
  const imp = UI.imp;
  if (!imp) return `<div class="pad"><a class="back" href="#/more">‹ More</a><h1 class="title">Import</h1><p class="empty">Choose your export file from More to see a preview.</p></div>`;
  const d = imp.data, p = importPlan();
  const range = d.workouts.length ? `${fmtDate(d.workouts[0].start, { day: 'numeric', month: 'short', year: 'numeric' })} to ${fmtDate(d.workouts[d.workouts.length - 1].start, { day: 'numeric', month: 'short', year: 'numeric' })}` : '';
  const opts = S.exercises.filter(e => !e.archived || Object.values(imp.map).includes(e.id)).slice().sort((a, b) => a.name.localeCompare(b.name));
  const newCount = d.exercises.filter(x => p.exUsed.has(x.name) && imp.map[x.name] === '__new').length;
  const rows = d.exercises.map(x => {
    const m = imp.map[x.name], g = x.guess;
    const newLabel = `New: ${[LOAD_TYPES[g.loadType], g.primary || (g.loadType === 'distance' ? 'cardio' : 'no muscle'), g.unilateral ? 'each side' : ''].filter(Boolean).join(', ')}`;
    return `<div class="improw"><div><b>${esc(x.name)}</b><span class="muted small">${plural(x.setCount, 'set')} in ${plural(x.sessions, 'workout')}</span></div>
      <select data-impmap="${esc(x.name)}" aria-label="Save ${esc(x.name)} as"><option value="__new" ${m === '__new' ? 'selected' : ''}>${esc(newLabel)}</option><option value="__skip" ${m === '__skip' ? 'selected' : ''}>Skip, don't import</option>
      <optgroup label="Same as an exercise you have">${opts.map(e => `<option value="${esc(e.id)}" ${m === e.id ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</optgroup></select></div>`;
  });
  const shown = imp.showAll ? rows : rows.slice(0, 25);
  return `<div class="pad"><a class="back" href="#/more" data-act="imp-cancel">‹ Cancel</a><h1 class="title">Import preview</h1>
    <p class="muted">${esc(d.fileName)} · ${plural(d.workouts.length, 'workout')} · ${range}</p>
    <div class="stats"><div><b>${p.add.length}</b><span>workouts to add</span></div><div><b>${p.sets.toLocaleString('en-AU')}</b><span>sets</span></div><div><b>${newCount}</b><span>new exercises</span></div></div>
    ${p.dup.length ? `<p class="muted small">${plural(p.dup.length, 'workout')} from this file ${p.dup.length === 1 ? 'is' : 'are'} already imported and will be skipped.</p>` : ''}
    ${p.overlap.length ? `<div class="notice"><span>${plural(p.overlap.length, 'workout')} fall on days you already logged in this app (${p.overlap.slice(-4).map(w => fmtDate(w.start)).join(', ')}${p.overlap.length > 4 ? ', …' : ''}). They are left out so nothing is counted twice.</span>
      <label class="check sm"><input type="checkbox" data-act="imp-overlap" ${imp.overlap ? 'checked' : ''}><span>Import them too</span></label></div>` : ''}
    ${d.bad ? `<p class="muted small">${plural(d.bad, 'row')} without an exercise or a readable date will be ignored.</p>` : ''}
    <section class="panel"><h2>Exercises</h2><p class="muted small">Matching names are linked to your exercises, so last-time comparisons and records carry on. Anything else becomes a new exercise tagged Imported, which you can edit later. Change any of them here.</p>
      ${shown.join('')}${rows.length > shown.length ? `<button class="btn sm ghostb" data-act="imp-all">Show all ${rows.length}</button>` : ''}</section>
    <p class="muted small">Weights are kg. Sets of one-sided exercises count for each side, as in the rest of the app. Your existing workouts, plan and exercises are not changed. Tip: export a backup first.</p>
    <div class="row gap"><button class="btn big" data-act="imp-go" ${p.add.length ? '' : 'disabled'} data-confirm="Tap again to import ${plural(p.add.length, 'workout')}">Import ${plural(p.add.length, 'workout')}</button></div></div>`;
}

// ---------- charts ----------
function drawChart(el) {
  const id = el.dataset.chart; let pts = [];
  if (id === '__bw') pts = S.bodyweight.slice().sort((a, b) => a.t - b.t).map(x => ({ t: x.t, v: x.kg }));
  else {
    const e = ex(id);
    finished().slice().reverse().forEach(w => w.items.forEach(it => {
      if (it.ex !== id) return; const ws = working(it); if (!ws.length) return;
      let v = isLift(e) ? Math.max(...ws.map(s => e1rm(s.weight, s.reps))) : e.loadType === 'time' ? Math.max(...ws.map(s => s.sec || 0)) : e.loadType === 'distance' ? Math.min(...ws.filter(s => s.km && s.sec).map(s => s.sec / s.km)) : Math.max(...ws.map(s => s.reps || 0));
      if (isFinite(v) && v > 0) pts.push({ t: w.startedAt, v });
    }));
  }
  const W = el.clientWidth, H = el.clientHeight; if (pts.length < 2 || !W) { el.innerHTML = '<p class="empty">Needs two sessions to draw.</p>'; return; }
  const m = { l: 44, r: 12, t: 14, b: 26 };
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)); if (hi - lo < 1) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
  const x = t => m.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * (W - m.l - m.r);
  const y = v => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
  const pace = id !== '__bw' && ex(id).loadType === 'distance';
  const fmt = v => pace ? fmtDur(v) : num(Math.round(v * 2) / 2);
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
  const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
  const lp = pts[pts.length - 1];
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Progress chart">
    ${ticks.map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
    <text x="${m.l}" y="${H - 6}">${fmtDate(t0)}</text><text x="${W - m.r}" y="${H - 6}" text-anchor="end">${fmtDate(t1)}</text>
    <path d="${d}" class="line"/>${pts.map(p => `<circle cx="${x(p.t)}" cy="${y(p.v)}" r="3" class="dot"/>`).join('')}
    <circle cx="${x(lp.t)}" cy="${y(lp.v)}" r="5" class="dot last"/></svg>`;
}
let chartRO = null;
if (window.ResizeObserver) chartRO = new ResizeObserver(() => document.querySelectorAll('[data-chart]').forEach(drawChart));
window.addEventListener('resize', () => document.querySelectorAll('[data-chart]').forEach(drawChart));

// ---------- timers ----------
function tick() {
  if (S && S.active) { const t = Math.floor((Date.now() - S.active.startedAt) / 60000) + ' min'; document.querySelectorAll('[data-elapsed]').forEach(el => el.textContent = t); }
  const bar = $('.restbar');
  if (UI.rest) {
    const left = Math.ceil((UI.rest.end - Date.now()) / 1000);
    if (left <= 0) {
      if (!UI.rest.buzzed) { UI.rest.buzzed = true; try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch (e) {} }
      if (left < -4) { UI.rest = null; if (bar) bar.hidden = true; return; }
    }
    if (bar) { bar.hidden = false; bar.classList.toggle('over', left <= 0); $('[data-rest]', bar).textContent = left > 0 ? fmtDur(left) : 'Go'; }
  } else if (bar) bar.hidden = true;
}
setInterval(tick, 1000);

// ---------- actions ----------
function curWorkout() { const r = route(); return r.name === 'active' ? S.active : r.name === 'edit' ? S.workouts.find(w => w.id === r.id) : null; }
function itemById(w, id) { return w && w.items.find(it => it.id === id); }
function tplItem(id) { for (const t of S.templates) { const i = t.items.findIndex(x => x.id === id); if (i >= 0) return { t, i, it: t.items[i] }; } return null; }
function moveIn(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
function scrollToSet(sid) {
  const el = document.querySelector(`[data-set="${sid}"]`); if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 80 || r.bottom > window.innerHeight - 160) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function tickSet(w, sid, live) {
  const f = findSet(w, sid); if (!f) return;
  const { s, it } = f; const e = ex(it.ex);
  if (s.done) { s.done = false; s.doneAt = null; UI.focus = sid; save(); rerender(); return; }
  const need = { weight: ['reps'], added: ['reps'], reps: ['reps'], time: ['sec'], distance: ['km', 'sec'] }[e.loadType] || [];
  if (need.some(k => s[k] == null)) { toast(`Enter ${need.map(k => ({ reps: 'reps', sec: 'time', km: 'distance' }[k])).join(' and ')} first`); return; }
  if (e.loadType === 'weight' && s.weight == null) s.weight = 0;
  s.done = true; s.doneAt = Date.now();
  if (live) {
    const order = setOrder(w); const pos = order.findIndex(x => x.s.id === sid);
    const g = groups(w.items).find(g => g.includes(f.i));
    const laterInRound = g.slice(g.indexOf(f.i) + 1).some(i => w.items[i].sets[f.r] && !w.items[i].sets[f.r].done);
    const nxt = order.slice(pos + 1).find(x => !x.s.done) || order.find(x => !x.s.done);
    UI.focus = nxt ? nxt.s.id : null;
    const rest = w.items[g[g.length - 1]].tgt?.rest ?? 90;
    if (!laterInRound && nxt && rest > 0) UI.rest = { end: Date.now() + rest * 1000 };
    else if (laterInRound) UI.rest = null;
  }
  save(); rerender();
  if (live && UI.focus) setTimeout(() => scrollToSet(UI.focus), 30);
}

function finishWorkout() {
  const w = S.active; if (!w) return;
  w.items.forEach(it => { it.sets = it.sets.filter(s => s.done); });
  w.endedAt = Date.now(); S.workouts.push(w); S.active = null; UI.rest = null; UI.focus = null;
  if (w.templateId) { const i = S.templates.findIndex(t => t.id === w.templateId); if (i >= 0 && S.templates.length) S.settings.next = S.templates[(i + 1) % S.templates.length].id; }
  flush(); go('#/workout/' + w.id);
}

function download(name, text, type) {
  const blob = new Blob([text], { type }); const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function stamp() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function exportJSON() { S.settings.lastExport = Date.now(); flush(); download(`workouts-${stamp()}.json`, JSON.stringify(S, null, 1), 'application/json'); toast('Backup file saved to Downloads'); rerender(); }
function exportCSV() {
  const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const rows = [['date', 'workout', 'exercise', 'set', 'warmup', 'weight_kg', 'reps', 'seconds', 'km', 'rpe', 'note']];
  finished().slice().reverse().forEach(w => w.items.forEach(it => it.sets.forEach((s, k) => rows.push([new Date(w.startedAt).toISOString(), w.name, ex(it.ex).name, k + 1, s.warmup ? 1 : 0, s.weight, s.reps, s.sec, s.km, s.rpe, s.note]))));
  S.settings.lastExport = Date.now(); flush();
  download(`sets-${stamp()}.csv`, rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv'); toast('CSV saved to Downloads'); rerender();
}

const armed = new WeakMap();
function confirmed(btn) {
  if (!btn.dataset.confirm) return true;
  if (armed.get(btn)) return true;
  const orig = btn.textContent; btn.textContent = btn.dataset.confirm; btn.classList.add('armed'); armed.set(btn, true);
  setTimeout(() => { if (btn.isConnected) { btn.textContent = orig; btn.classList.remove('armed'); armed.delete(btn); } }, 3500);
  return false;
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') return; // handled on change
  if (!confirmed(el)) { ev.preventDefault(); return; }
  const w = curWorkout(); const live = route().name === 'active';
  switch (act) {
    case 'start': startWorkout(id); break;
    case 'start-empty': startWorkout(null); break;
    case 'start-run': startRun(); break;
    case 'week': UI.weekOffset = Math.min(0, UI.weekOffset + +el.dataset.d); rerender(); break;
    case 'muscle': UI.openMuscle = UI.openMuscle === id ? null : id; rerender(); break;
    case 'finish': finishWorkout(); break;
    case 'discard': S.active = null; UI.rest = null; save(); go('#/today'); toast('Workout discarded'); break;
    case 'tick': tickSet(w, id, live); break;
    case 'focus': UI.focus = UI.focus === id && !live ? null : id; rerender(); break;
    case 'rpe': { const f = findSet(w, id); if (f) { const v = +el.dataset.v; f.s.rpe = f.s.rpe === v ? null : v; save(); rerender(); } break; }
    case 'step': {
      const f = findSet(w, id); if (!f) break; const k = el.dataset.f, d = +el.dataset.d;
      f.s[k] = Math.max(0, r2((f.s[k] || 0) + d)); save();
      const inp = document.querySelector(`[data-sf="${k}"][data-id="${id}"]`); if (inp) inp.value = f.s[k];
      if (f.s.done) rerender(); break;
    }
    case 'add-set': {
      const it = itemById(w, id); if (!it) break; const prev = it.sets[it.sets.length - 1];
      const s = prev ? Object.assign({}, prev, { id: uid(), done: false, doneAt: null, warmup: false, note: '' }) : buildSets(it.ex, Object.assign({}, it.tgt, { sets: 1 }), w.startedAt, w.id)[0];
      it.sets.push(s); UI.focus = s.id; save(); rerender(); break;
    }
    case 'del-set': { const f = findSet(w, id); if (f) { snapshot(); f.it.sets.splice(f.r, 1); UI.focus = null; save(); rerender(); toast('Set deleted', true); } break; }
    case 'menu': UI.openMenu = UI.openMenu === id ? null : id; rerender(); break;
    case 'alt': {
      const it = itemById(w, id); if (!it || it.ex === el.dataset.ex) break;
      it.ex = el.dataset.ex; if (it.tid) S.settings.choices[it.tid] = it.ex;
      if (!it.sets.some(s => s.done)) it.sets = buildSets(it.ex, it.tgt, w.startedAt, w.id);
      UI.focus = null; save(); rerender(); break;
    }
    case 'item-up': case 'item-down': { const i = w.items.findIndex(x => x.id === id); moveIn(w.items, i, act === 'item-up' ? -1 : 1); save(); rerender(); break; }
    case 'item-ss': { const it = itemById(w, id); it.ss = !it.ss; save(); rerender(); break; }
    case 'item-remove': { snapshot(); w.items = w.items.filter(x => x.id !== id); UI.openMenu = null; UI.focus = null; save(); rerender(); toast('Exercise removed', true); break; }
    case 'add-ex': UI.pick = { mode: 'w-add', wid: w.id, live, title: 'Add exercise', back: location.hash }; UI.q = ''; go('#/pick'); break;
    case 'swap': UI.pick = { mode: 'w-swap', wid: w.id, live, item: id, title: 'Swap exercise', back: location.hash }; UI.q = ''; go('#/pick'); break;
    case 'pick': doPick(id); break;
    case 'open-ex': go('#/exercise/' + encodeURIComponent(id)); break;
    case 'fgroup': UI.group = UI.group === id ? '' : id; rerender(); break;
    case 'del-workout': snapshot(); S.workouts = S.workouts.filter(x => x.id !== id); save(); go('#/history'); toast('Workout deleted', true); break;
    case 'set-next': S.settings.next = id; save(); rerender(); break;
    case 'tpl-up': case 'tpl-down': { const i = S.templates.findIndex(t => t.id === id); moveIn(S.templates, i, act === 'tpl-up' ? -1 : 1); save(); rerender(); break; }
    case 'tpl-new': { const t = { id: 'tpl-' + uid(), name: 'New session', subtitle: '', durMin: 45, durMax: 45, notes: '', items: [] }; S.templates.push(t); save(); go('#/template/' + t.id); break; }
    case 'tpl-dup': { const s = S.templates.find(t => t.id === id); const t = JSON.parse(JSON.stringify(s)); t.id = 'tpl-' + uid(); t.name = s.name + ' copy'; t.items.forEach(x => x.id = 'ti-' + uid()); S.templates.push(t); save(); go('#/template/' + t.id); break; }
    case 'tpl-del': snapshot(); S.templates = S.templates.filter(t => t.id !== id); if (S.settings.next === id) S.settings.next = S.templates[0]?.id || null; save(); go('#/plan'); toast('Session deleted', true); break;
    case 'ti-up': case 'ti-down': { const f = tplItem(id); moveIn(f.t.items, f.i, act === 'ti-up' ? -1 : 1); f.t.items[0].ss = false; save(); rerender(); break; }
    case 'ti-del': { const f = tplItem(id); snapshot(); f.t.items.splice(f.i, 1); if (f.t.items[0]) f.t.items[0].ss = false; save(); rerender(); toast('Exercise removed', true); break; }
    case 'ti-alt-del': { const f = tplItem(id); f.it.alts.splice(+el.dataset.k, 1); save(); rerender(); break; }
    case 'ti-alt-add': { const f = tplItem(id); UI.pick = { mode: 't-alt', tid: f.t.id, item: id, title: 'Add an either/or option', back: location.hash }; UI.q = ''; go('#/pick'); break; }
    case 'ti-swap': { const f = tplItem(id); UI.pick = { mode: 't-swap', tid: f.t.id, item: id, title: 'Change exercise', back: location.hash }; UI.q = ''; go('#/pick'); break; }
    case 'ti-add': UI.pick = { mode: 't-add', tid: id, title: 'Add to ' + S.templates.find(t => t.id === id).name, back: location.hash }; UI.q = ''; go('#/pick'); break;
    case 'plan-update': applyPlanUpdate(); go('#/plan'); toast('Plan updated to Gyms 1 to 5. Your history is unchanged'); break;
    case 'plan-later': S.settings.planDismissed = true; save(); rerender(); toast('You can switch later from the Plan tab'); break;
    case 'plan-undo': undoPlanUpdate(); rerender(); toast('Previous plan restored'); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'imp-go': applyImport(); break;
    case 'hist-more': UI.histN = (UI.histN || 60) + 100; rerender(); break;
    case 'imp-cancel': UI.imp = null; break;
    case 'imp-all': UI.imp.showAll = true; rerender(); break;
    case 'bw-del': S.bodyweight = S.bodyweight.filter(x => String(x.t) !== id); save(); rerender(); break;
    case 'reset': S = freshState(); UI.focus = null; UI.rest = null; flush(); go('#/today'); toast('All data erased'); break;
    case 'rest-add': if (UI.rest) { UI.rest.end = Math.max(UI.rest.end, Date.now()) + 30000; UI.rest.buzzed = false; tick(); } break;
    case 'rest-skip': UI.rest = null; tick(); break;
    case 'undo': undo(); break;
  }
});

function doPick(exId) {
  const p = UI.pick; if (!p) return;
  const e = ex(exId);
  if (p.mode === 'w-add' || p.mode === 'w-swap') {
    const w = p.live ? S.active : S.workouts.find(x => x.id === p.wid); if (!w) return;
    if (p.mode === 'w-add') { const it = makeItem(exId, { sets: e.loadType === 'distance' ? 1 : 3, rest: 90 }); it.sets = buildSets(exId, it.tgt, w.startedAt, w.id); w.items.push(it); UI.focus = it.sets[0]?.id || null; setTimeout(() => { const c = document.getElementById('it-' + it.id); c && c.scrollIntoView({ block: 'start' }); }, 60); }
    else { const it = itemById(w, p.item); if (it) { it.ex = exId; it.options = [exId]; it.checklist = e.loadType === 'check' ? [{ label: 'Done', done: false }] : null; if (!it.sets.some(s => s.done)) it.sets = buildSets(exId, it.tgt, w.startedAt, w.id); } }
  } else {
    const t = S.templates.find(x => x.id === p.tid); if (!t) return;
    if (p.mode === 't-add') t.items.push({ id: 'ti-' + uid(), ex: exId, alts: [], ss: false, section: e.loadType === 'check' ? 'mobility' : 'main', sets: 3, lo: e.loadType === 'time' ? 30 : 8, hi: e.loadType === 'time' ? 30 : 12, perSide: !!e.unilateral, rest: 90, checklist: e.loadType === 'check' ? ['Item'] : undefined });
    else { const it = t.items.find(x => x.id === p.item); if (it) { if (p.mode === 't-alt') { if (exId !== it.ex && !it.alts.includes(exId)) it.alts.push(exId); } else { it.ex = exId; it.alts = it.alts.filter(a => a !== exId); if (e.loadType === 'check' && !it.checklist) it.checklist = ['Item']; } } }
  }
  const back = p.back; UI.pick = null; UI.openMenu = null; save(); go(back);
}

document.addEventListener('change', ev => {
  const el = ev.target; const act = el.dataset.act; const w = curWorkout();
  if (act === 'warmup') { const f = findSet(w, el.dataset.id); if (f) { f.s.warmup = el.checked; save(); rerender(); } }
  else if (act === 'checkitem') { const it = itemById(w, el.dataset.id); if (it) { it.checklist[+el.dataset.k].done = el.checked; save(); } }
  else if (act === 'farch') { UI.showArchived = el.checked; rerender(); }
  else if (act === 'remind') { S.settings.remindExport = el.checked; save(); }
  else if (act === 'ti-ss') { const f = tplItem(el.dataset.id); f.it.ss = el.checked; save(); rerender(); }
  else if (act === 'ti-side') { const f = tplItem(el.dataset.id); f.it.perSide = el.checked; save(); rerender(); }
  else if (el.id === 'exequip') { UI.equip = el.value; rerender(); }
  else if (el.id === 'restore') restore(el.files[0]);
  else if (el.id === 'import-file') { readImport(el.files[0]); el.value = ''; }
  else if (el.dataset.impmap != null && UI.imp) { UI.imp.map[el.dataset.impmap] = el.value; rerender(); }
  else if (act === 'imp-overlap' && UI.imp) { UI.imp.overlap = el.checked; rerender(); }
  else if (el.dataset.tif === 'section' || el.dataset.tif === 'checklist' || el.dataset.tf) rerender();
});

document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.id === 'exq') { UI.q = el.value; const l = $('#exlist'); if (l) l.innerHTML = exList(route().name === 'pick'); return; }
  if (el.dataset.sf) {
    const w = curWorkout(); const f = findSet(w, el.dataset.id); if (!f) return; const k = el.dataset.sf;
    if (k === 'dur') f.s.sec = parseDur(el.value); else if (k === 'note') f.s.note = el.value; else f.s[k] = parseNum(el.value);
    save(); return;
  }
  if (el.dataset.wf) { const w = curWorkout(); if (w) { w[el.dataset.wf] = el.value; save(); } return; }
  if (el.dataset.if) { const w = curWorkout(); const it = itemById(w, el.dataset.id); if (it) { it[el.dataset.if] = el.value; save(); } return; }
  if (el.dataset.tf) { const t = S.templates.find(x => x.id === route().id); if (!t) return; const k = el.dataset.tf; t[k] = (k === 'durMin' || k === 'durMax') ? parseNum(el.value) : el.value; save(); return; }
  if (el.dataset.tif) {
    const f = tplItem(el.dataset.id); if (!f) return; const k = el.dataset.tif;
    if (k === 'section') f.it.section = el.value;
    else if (k === 'checklist') f.it.checklist = el.value.split('\n').map(x => x.trim()).filter(Boolean);
    else f.it[k] = parseNum(el.value);
    save();
  }
});
// Select whole value on focus so a pre-filled number is easy to overwrite.
document.addEventListener('focusin', ev => { if (ev.target.classList && ev.target.classList.contains('in')) setTimeout(() => { try { ev.target.select(); } catch (e) {} }, 0); });

document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target;
  if (f.id === 'exform') {
    const fd = new FormData(f); const name = String(fd.get('name') || '').trim(); if (!name) { toast('Give it a name'); return; }
    let id = f.dataset.id;
    const data = { name, loadType: fd.get('loadType'), equipment: fd.get('equipment'), primary: fd.get('primary') || null, secondary: fd.getAll('secondary'),
      step: parseNum(fd.get('step')) ?? 2.5, tags: String(fd.get('tags') || '').split(',').map(x => x.trim()).filter(Boolean),
      unilateral: !!fd.get('unilateral'), priority: !!fd.get('priority'), archived: !!fd.get('archived'), notes: String(fd.get('notes') || '') };
    if (!id) {
      id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ex'; if (EX[id]) id += '-' + uid().slice(-4);
      S.exercises.push(Object.assign({ id, custom: true }, data)); save(); EX = exMap();
      if (UI.pick) { doPick(id); return; }
      go('#/exercise/' + encodeURIComponent(id));
    } else { Object.assign(EX[id], data); save(); go('#/exercise/' + encodeURIComponent(id)); }
    toast('Saved');
  } else if (f.id === 'bwform') {
    const kg = parseNum($('#bwkg').value); if (!kg) return;
    S.bodyweight.push({ t: Date.now(), kg }); save(); rerender();
  }
});

function restore(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.exercises) || !Array.isArray(d.workouts) || !Array.isArray(d.templates)) throw new Error('not a workout backup');
      if (d.settings && d.settings.planVersion == null) d.settings.planVersion = 1;
      snapshot(); S = Object.assign(freshState(), d); S.settings = Object.assign(freshState().settings, d.settings || {});
      flush(); go('#/today'); toast(`Restored ${plural(S.workouts.length, 'workout')}`, true);
    } catch (e) { toast('Could not restore: ' + e.message); }
  };
  r.readAsText(file);
}

// ---------- toast ----------
let toastTimer = null;
function toast(msg, withUndo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${withUndo && UI.undo ? '<button class="btn sm" data-act="undo">Undo</button>' : ''}`;
  t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, withUndo ? 6000 : 2500);
}
function hideToast() { $('#toast').hidden = true; }

// ---------- boot ----------
async function boot() {
  await Store.open();
  try { S = await Store.get(); } catch (e) { S = null; }
  if (!S) { S = freshState(); flush(); }
  if (S.settings && S.settings.planVersion == null) S.settings.planVersion = 1; // saved before plan versions existed
  S.settings = Object.assign(freshState().settings, S.settings || {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(p => UI.persisted = p).catch(() => {});
  if (Store.mode === 'memory') setTimeout(() => toast('Storage is blocked here, so nothing will be kept after closing'), 500);
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
    try { navigator.serviceWorker && navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  }
}
window.__wt = { get state() { return S; }, render, freshState }; // for debugging from the console
boot();
}

// Import from a previous workout app (the set-per-row export: title, start_time, exercise_title, set_index, weight_kg, reps, ...).
// Reads .xlsx or .csv entirely on the phone. Nothing here touches saved data: it only turns a file into
// a neutral list of workouts that app.js shows as a preview and, once confirmed, appends.
'use strict';

const WTImport = (() => {
  // ---------- zip + xlsx (no library: the browser inflates with DecompressionStream) ----------
  async function unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('not a valid .xlsx file');
    const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const files = {};
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
      files[name] = { method, csize, off };
      p += 46 + nlen + xlen + clen;
    }
    return async name => {
      const f = files[name]; if (!f) return null;
      const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
      const data = u8.subarray(start, start + f.csize);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (f.method !== 8) throw new Error('unsupported compression in .xlsx');
      if (typeof DecompressionStream === 'undefined') throw new Error('this browser cannot open .xlsx, export as CSV instead');
      const out = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(out).text();
    };
  }
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const kids = (el, tag) => Array.from(el.children).filter(c => c.localName === tag);
  const textOf = el => Array.from(el.getElementsByTagName('*')).filter(c => c.localName === 't').map(t => t.textContent).join('');
  const DATE_FMT_IDS = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47]);

  // Excel date serial → local wall-clock Date (the phone's time zone, like times typed into the old app).
  function serialToDate(v) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v * 864e5 / 1000) * 1000);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds());
  }

  async function readXlsx(buf) {
    const get = await unzip(buf);
    const wb = xml(await get('xl/workbook.xml') || '');
    const sheet = wb.getElementsByTagName('sheet')[0] || Array.from(wb.getElementsByTagName('*')).find(e => e.localName === 'sheet');
    let path = 'xl/worksheets/sheet1.xml';
    const rid = sheet && (sheet.getAttribute('r:id') || Array.from(sheet.attributes).find(a => a.localName === 'id')?.value);
    const rels = await get('xl/_rels/workbook.xml.rels');
    if (rid && rels) {
      const rel = Array.from(xml(rels).getElementsByTagName('*')).find(e => e.localName === 'Relationship' && e.getAttribute('Id') === rid);
      if (rel) { const t = rel.getAttribute('Target'); path = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
    }
    const ssXml = await get('xl/sharedStrings.xml');
    const shared = ssXml ? Array.from(xml(ssXml).documentElement.children).filter(c => c.localName === 'si').map(textOf) : [];
    // Which cell styles are dates, so an Excel-converted date comes back as a date, not a number.
    const dateStyle = [];
    const stXml = await get('xl/styles.xml');
    if (stXml) {
      const st = xml(stXml).documentElement, custom = {};
      Array.from(st.getElementsByTagName('*')).filter(e => e.localName === 'numFmt').forEach(f => custom[f.getAttribute('numFmtId')] = f.getAttribute('formatCode') || '');
      const xfs = Array.from(st.getElementsByTagName('*')).find(e => e.localName === 'cellXfs');
      if (xfs) kids(xfs, 'xf').forEach((x, i) => {
        const id = +x.getAttribute('numFmtId'); const code = (custom[id] || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, '');
        dateStyle[i] = DATE_FMT_IDS.has(id) || (custom[id] != null && /[dmy]/i.test(code));
      });
    }
    const sx = await get(path); if (!sx) throw new Error('no worksheet found in the file');
    const doc = xml(sx); const rows = [];
    Array.from(doc.getElementsByTagName('*')).filter(e => e.localName === 'row').forEach(r => {
      const row = [];
      kids(r, 'c').forEach((c, k) => {
        const ref = c.getAttribute('r'); let col = k;
        if (ref) { col = 0; for (const ch of ref.replace(/\d+/g, '')) col = col * 26 + ch.charCodeAt(0) - 64; col--; }
        const t = c.getAttribute('t'), v = kids(c, 'v')[0]?.textContent;
        let val = null;
        if (t === 's') val = shared[+v] ?? '';
        else if (t === 'inlineStr') val = textOf(c);
        else if (t === 'str' || t === 'e') val = v ?? '';
        else if (t === 'b') val = v === '1';
        else if (v != null && v !== '') { val = +v; if (dateStyle[+c.getAttribute('s')]) val = serialToDate(val); }
        row[col] = val;
      });
      rows.push(row);
    });
    return rows;
  }

  function readCsv(text) {
    text = text.replace(/^﻿/, '');
    const delim = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => String(c).trim() !== ''));
  }

  // ---------- cleaning ----------
  // Text that went through Excel as Windows-1252 ("Morning workout â˜€ï¸") is turned back into what was typed.
  const CP1252 = { 0x20AC: 0x80, 0x201A: 0x82, 0x192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x2C6: 0x88, 0x2030: 0x89, 0x160: 0x8A, 0x2039: 0x8B, 0x152: 0x8C, 0x17D: 0x8E,
    0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x2DC: 0x98, 0x2122: 0x99, 0x161: 0x9A, 0x203A: 0x9B, 0x153: 0x9C, 0x17E: 0x9E, 0x178: 0x9F };
  function fixText(s) {
    if (s == null) return '';
    if (s instanceof Date) return s.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
    s = String(s).trim();
    if (!/[\u0080-ÿ]/.test(s)) return s;
    const bytes = [];
    for (const ch of s) { const c = ch.codePointAt(0); if (c < 256) bytes.push(c); else if (CP1252[c]) bytes.push(CP1252[c]); else return s; }
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)).trim(); } catch (e) { return s; }
  }
  const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
  function parseWhen(v) {
    if (v instanceof Date) return v.getTime();
    if (typeof v === 'number') return serialToDate(v).getTime();
    const s = String(v ?? '').trim(); if (!s) return null; let m;
    const hm = (h, mi, ap) => { h = +h; if (ap) { ap = ap.toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; } return [h, +mi]; };
    if ((m = s.match(/^(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i)) && MONTHS[m[2].slice(0, 3).toLowerCase()] != null)
      return new Date(+m[3], MONTHS[m[2].slice(0, 3).toLowerCase()], +m[1], ...hm(m[4], m[5], m[6])).getTime();
    if ((m = s.match(/^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i)) && MONTHS[m[1].slice(0, 3).toLowerCase()] != null)
      return new Date(+m[3], MONTHS[m[1].slice(0, 3).toLowerCase()], +m[2], ...hm(m[4], m[5], m[6])).getTime();
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/))) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime();
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i))) return new Date(+m[3], +m[2] - 1, +m[1], ...hm(m[4], m[5], m[6])).getTime(); // day first, as in Australia
    const t = Date.parse(s); return isNaN(t) ? null : t;
  }
  const n = v => { if (v == null || v === '') return null; const x = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; };

  // ---------- rows → workouts ----------
  function toWorkouts(rows) {
    const hi = rows.findIndex(r => r.some(c => String(c ?? '').trim().toLowerCase() === 'exercise_title'));
    if (hi < 0) throw new Error('could not find the columns (title, start_time, exercise_title …) in this file');
    const head = rows[hi].map(c => String(c ?? '').trim().toLowerCase());
    const col = name => head.indexOf(name);
    const C = { title: col('title'), start: col('start_time'), end: col('end_time'), desc: col('description'), ex: col('exercise_title'), ss: col('superset_id'),
      exNotes: col('exercise_notes'), idx: col('set_index'), type: col('set_type'), kg: col('weight_kg'), lbs: col('weight_lbs'), reps: col('reps'),
      km: col('distance_km'), mi: col('distance_miles'), sec: col('duration_seconds'), rpe: col('rpe') };
    if (C.start < 0 || C.ex < 0) throw new Error('the file needs at least start_time and exercise_title columns');
    const get = (r, k) => C[k] < 0 ? null : r[C[k]];
    const byKey = new Map(); let bad = 0;
    rows.slice(hi + 1).forEach(r => {
      const exName = fixText(get(r, 'ex')); const start = parseWhen(get(r, 'start'));
      if (!exName || start == null) { if (r.some(c => c != null && String(c).trim() !== '')) bad++; return; }
      const title = fixText(get(r, 'title')) || 'Workout';
      const key = start + '|' + title;
      let w = byKey.get(key);
      if (!w) { w = { key, title, start, end: parseWhen(get(r, 'end')), notes: fixText(get(r, 'desc')), items: [] }; byKey.set(key, w); }
      const ssId = get(r, 'ss'); const ss = ssId == null || ssId === '' ? null : String(ssId);
      let it = w.items[w.items.length - 1];
      if (!it || it.name !== exName || it.ssId !== ss) { it = { name: exName, ssId: ss, notes: fixText(get(r, 'exNotes')), sets: [] }; w.items.push(it); }
      let kg = n(get(r, 'kg')); if (kg == null && n(get(r, 'lbs')) != null) kg = Math.round(n(get(r, 'lbs')) * 0.45359237 * 100) / 100;
      let km = n(get(r, 'km')); if (km == null && n(get(r, 'mi')) != null) km = Math.round(n(get(r, 'mi')) * 1.609344 * 100) / 100;
      const type = String(get(r, 'type') ?? 'normal').trim().toLowerCase();
      it.sets.push({ idx: n(get(r, 'idx')) ?? it.sets.length, type, kg, reps: n(get(r, 'reps')), km: km || null, sec: n(get(r, 'sec')) || null, rpe: n(get(r, 'rpe')) });
    });
    const workouts = Array.from(byKey.values()).sort((a, b) => a.start - b.start);
    workouts.forEach(w => w.items.forEach(it => it.sets.sort((a, b) => a.idx - b.idx)));
    return { workouts, bad };
  }

  // What a new exercise should look like, guessed from its name and how it was logged.
  const MUSCLE_WORDS = [
    [/rear delt|reverse fly|face pull/, 'rear delts'], [/shrug/, 'traps'], [/calf/, 'calves'], [/adduct/, 'adductors'], [/abduct|glute|hip thrust/, 'glutes'],
    [/leg curl|hamstring|romanian|rdl|stiff leg|good morning/, 'hamstrings'], [/deadlift/, 'hamstrings'],
    [/squat|leg press|leg extension|lunge|step up|hack/, 'quads'],
    [/crunch|plank|twist|side bend|vacuum|sit up|sit-up|leg raise|knee raise|ab wheel|rollout|dead bug|hollow|woodchop|pallof|\babs?\b|core/, 'core'],
    [/wrist|forearm|farmer/, 'forearms'], [/tricep|skull|pushdown|dip|overhead extension|kickback/, 'triceps'], [/curl/, 'biceps'],
    [/lateral raise|shoulder press|overhead press|military|arnold|front raise|upright row/, 'shoulders'],
    [/\brows?\b|pulldown|pull down|\bchin|pull up|pull-up|pullover|\blat\b/, 'back'],
    [/bench|chest|fly|flye|pec|butterfly|push up|push-up|converging|incline press/, 'chest']
  ];
  function guess(name, sets) {
    const l = name.toLowerCase();
    const any = f => sets.some(f);
    let loadType = 'weight';
    if (any(s => s.km)) loadType = 'distance';
    else if (/weighted/.test(l) && /chin|pull|dip|push/.test(l)) loadType = 'added';
    else if (any(s => s.sec) && !any(s => s.reps)) loadType = 'time';
    else if (!any(s => s.kg)) loadType = 'reps';
    const equipment = loadType === 'added' ? 'bodyweight' : /assist|smith|machine|leverage|iso-lateral|hack|pec deck|torture/.test(l) ? 'machine' : /cable|pushdown|face pull/.test(l) ? 'cable'
      : /dumbbell|\bdb\b/.test(l) ? 'dumbbell' : /barbell|t bar|ez bar/.test(l) ? 'barbell' : /band/.test(l) ? 'band' : /bodyweight|plank|vacuum/.test(l) || loadType === 'reps' || loadType === 'time' ? 'bodyweight' : 'other';
    const hit = loadType === 'distance' ? null : MUSCLE_WORDS.find(([re]) => re.test(l));
    const unilateral = /single|unilateral|one arm|one-arm|one leg|one-leg|bulgarian|split squat|lunge|concentration/.test(l);
    return { loadType, equipment, primary: hit ? hit[1] : null, unilateral, step: equipment === 'dumbbell' ? 2 : loadType === 'added' ? 1.25 : 2.5,
      notes: /assist/.test(l) ? 'Weight is the assistance, so less is harder.' : '' };
  }

  async function read(file) {
    const isX = /\.xlsx$/i.test(file.name) || /spreadsheetml/.test(file.type);
    const rows = isX ? await readXlsx(await file.arrayBuffer()) : readCsv(await file.text());
    const { workouts, bad } = toWorkouts(rows);
    const ex = new Map();
    workouts.forEach(w => w.items.forEach(it => {
      let e = ex.get(it.name); if (!e) { e = { name: it.name, sets: [], sessions: 0 }; ex.set(it.name, e); }
      e.sets.push(...it.sets); e.sessions++;
    }));
    const exercises = Array.from(ex.values()).map(e => ({ name: e.name, sessions: e.sessions, setCount: e.sets.length, guess: guess(e.name, e.sets) }))
      .sort((a, b) => b.setCount - a.setCount);
    return { fileName: file.name, workouts, exercises, bad };
  }

  return { read, parseWhen, fixText, readCsv };
})();

/* Reads a training plan HTML file (the "Build & Shape" format) without running any of its code.
   It finds `const days = [ ... ]` in the page's script and reads it as plain data. */
(function (root) {
  'use strict';

  function fail(msg) { throw new Error(msg); }

  // A tiny reader for JavaScript object/array literals: strings, numbers, true/false/null,
  // arrays and objects (quoted or bare keys, trailing commas, comments). Anything else is refused.
  function readLiteral(src, start) {
    let i = start;
    const ws = () => {
      for (;;) {
        while (i < src.length && /\s/.test(src[i])) i++;
        if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
        if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue; }
        break;
      }
    };
    const str = () => {
      const q = src[i++]; let out = '';
      while (i < src.length && src[i] !== q) {
        let c = src[i++];
        if (q === '`' && c === '$' && src[i] === '{') fail('The plan uses ${…} inside text, which this app can’t read.');
        if (c === '\\') {
          c = src[i++];
          if (c === 'n') out += '\n'; else if (c === 't') out += '\t'; else if (c === 'r') { /* skip */ }
          else if (c === 'u') { const h = src.slice(i, i + 4); out += String.fromCharCode(parseInt(h, 16)); i += 4; }
          else if (c === '\n') { /* line continuation */ } else out += c;
        } else out += c;
      }
      if (src[i] !== q) fail('A piece of text in the plan is never closed.');
      i++; return out;
    };
    const val = () => {
      ws(); const c = src[i];
      if (c === '[') {
        i++; const arr = [];
        for (;;) { ws(); if (src[i] === ']') { i++; return arr; } arr.push(val()); ws(); if (src[i] === ',') i++; else if (src[i] !== ']') fail('Unexpected “' + (src[i] || 'end') + '” in a list.'); }
      }
      if (c === '{') {
        i++; const obj = {};
        for (;;) {
          ws(); if (src[i] === '}') { i++; return obj; }
          let key;
          if (src[i] === '"' || src[i] === "'" || src[i] === '`') key = str();
          else { const m = /^[A-Za-z_$][\w$]*|^\d+/.exec(src.slice(i, i + 64)); if (!m) fail('Unexpected “' + src[i] + '” in the plan.'); key = m[0]; i += key.length; }
          ws(); if (src[i] !== ':') fail('Expected “:” after ' + key + '.'); i++;
          obj[key] = val(); ws();
          if (src[i] === ',') i++; else if (src[i] !== '}') fail('Unexpected “' + (src[i] || 'end') + '” after ' + key + '.');
        }
      }
      if (c === '"' || c === "'" || c === '`') return str();
      const m = /^-?\d+(\.\d+)?/.exec(src.slice(i, i + 32));
      if (m) { i += m[0].length; return Number(m[0]); }
      for (const [w, v] of [['true', true], ['false', false], ['null', null], ['undefined', null]]) if (src.startsWith(w, i)) { i += w.length; return v; }
      fail('The plan contains code where plain text was expected, near “' + src.slice(i, i + 20) + '”.');
    };
    const value = val();
    return { value, end: i };
  }

  const clean = s => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '');
  const item = e => ({ name: clean(e && e.name), note: clean(e && e.note), sets: clean(e && e.sets) });
  const items = a => (Array.isArray(a) ? a.filter(e => e && clean(e.name)).map(item) : []);
  const textOf = h => clean(String(h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"'));

  function parsePlanHtml(html) {
    if (typeof html !== 'string' || !html.trim()) fail('That file is empty.');
    const m = /\b(?:const|let|var)\s+days\s*=\s*\[/.exec(html);
    if (!m) fail('This file doesn’t look like a training plan: it has no list of days in it.');
    const { value } = readLiteral(html, m.index + m[0].length - 1);
    const days = value.filter(d => d && typeof d === 'object').map((d, n) => ({
      day: clean(d.day) || 'Day ' + (n + 1),
      theme: clean(d.theme),
      warmup: items(d.warmup),
      main: items(d.main),
      finisher: items(d.finisher),
      tip: typeof d.tip === 'string' ? d.tip : '',
      total: clean(d.total)
    }));
    if (!days.length) fail('The plan has no days in it.');
    if (!days.some(d => d.main.length)) fail('None of the days in this plan has any exercises.');

    // Title, intro and footer notes are read as text only.
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html), title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const intro = /<div class="header">[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i.exec(html);
    const notes = [];
    const footer = /<div class="footer">([\s\S]*?)<div class="disclaimer">/i.exec(html) || /<div class="footer">([\s\S]*?)<\/body>/i.exec(html);
    if (footer) {
      const re = /<h4[^>]*>([\s\S]*?)<\/h4>\s*<ul[^>]*>([\s\S]*?)<\/ul>/gi; let g;
      while ((g = re.exec(footer[1]))) notes.push({ title: textOf(g[1]), items: (g[2].match(/<li[^>]*>[\s\S]*?<\/li>/gi) || []).map(textOf).filter(Boolean) });
    }
    const disc = /<div class="disclaimer">([\s\S]*?)<\/div>/i.exec(html);
    return {
      name: textOf(h1 ? h1[1] : title ? title[1] : '') || 'Training plan',
      intro: intro ? textOf(intro[1]) : '',
      notes,
      disclaimer: disc ? textOf(disc[1]).replace(/^Note:\s*/i, '') : '',
      days
    };
  }

  // "4 × 8–10", "3 × 10 each", "15 reps", "30s each side", "3 × 30s", "20–30 min", "2 × 15, slow lowering"
  function parseSets(s) {
    const t = String(s || '').replace(/\s+/g, ' ').trim();
    let m = /^(\d+)\s*[×x*]\s*(\d+)(?:\s*[–—-]\s*(\d+))?\s*(s|sec|secs|seconds|min|mins|minutes|reps?)?\b\s*(.*)$/i.exec(t);
    let sets = 1, lo, hi, unit, rest;
    if (m) { sets = +m[1]; lo = +m[2]; hi = m[3] ? +m[3] : null; unit = (m[4] || '').toLowerCase(); rest = m[5]; }
    else {
      m = /^(\d+)(?:\s*[–—-]\s*(\d+))?\s*(s|sec|secs|seconds|min|mins|minutes|reps?)?\b\s*(.*)$/i.exec(t);
      if (!m) return { sets: 1, lo: null, hi: null, unit: '', extra: t, text: t };
      lo = +m[1]; hi = m[2] ? +m[2] : null; unit = (m[3] || '').toLowerCase(); rest = m[4];
    }
    unit = /^s/.test(unit) ? 's' : /^m/.test(unit) ? 'min' : '';
    return { sets, lo, hi, unit, extra: clean(rest.replace(/^,\s*/, '')), text: t };
  }

  const api = { parsePlanHtml, parseSets, readLiteral };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlanParse = api;
})(this);

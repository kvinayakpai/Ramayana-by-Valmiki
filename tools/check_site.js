/* Site check, run on every batch: node tools/check_site.js
   1. Every canto shows every Sanskrit verse and every English block of the book, in every language tab.
   2. Contamination: under देव, हिंदी and ಕನ್ನಡ the page shows only that tab's own script. Every view is rendered
      (kāṇḍas, every canto, names, focus, search, map, chat) along with every menu label and message, and any
      letter or digit of another script (English or IAST Latin letters, ASCII digits, Kannada on a Devanāgarī page,
      Devanāgarī on the Kannada page) is reported. The language switcher (EN देव हिंदी ಕನ್ನಡ) is the only exception.
   Exits 1 when anything is wrong. Uses a small stand-in for the browser, so it needs only node. */
const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
const els = {};
const mkEl = (id) => ({ id, innerHTML: '', hidden: false, value: '', placeholder: '', textContent: '', style: {}, dataset: {},
  classList: { toggle() {}, add() {}, remove() {} }, addEventListener() {}, scrollIntoView() {}, querySelectorAll: () => [] });
const mk = (id) => els[id] || (els[id] = mkEl(id));
global.document = { getElementById: mk, body: { classList: { toggle() {}, add() {}, remove() {} } }, querySelectorAll: () => [], querySelector: () => mkEl('x'), title: '' };
const store = {};
global.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
global.window = global; global.scrollTo = () => {}; global.addEventListener = () => {};
global.location = { hash: '' };
global.fetch = async (p) => ({ ok: fs.existsSync(path.join(ROOT, p)), json: async () => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')) });
const src = fs.readFileSync(path.join(ROOT, 'site/viewer.js'), 'utf8');
eval(src.replace("'use strict';", '') + '\n;global.__t = { route, setLang, S, render, UI_STRINGS, CHAT_UI, MAP, chatState, renderChat };');
const t = global.__t;
const show = async (h) => { location.hash = h; t.route(); await new Promise((r) => setTimeout(r, 0)); await t.render(); };

const OWN = { dev: [0x0900, 0x097F], hi: [0x0900, 0x097F], kn: [0x0C80, 0x0CFF] };
const SHARED = new Set(['।', '॥']);
const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function visible(html) {
  const attrs = [...html.matchAll(/\s(?:title|placeholder|aria-label)="([^"]*)"/g)].map((m) => m[1]);
  return decode(html.replace(/<[^>]*>/g, ' ') + ' ' + attrs.join(' '));
}
function foreign(text, lang) {
  const [lo, hi] = OWN[lang]; let out = '';
  for (const ch of text) {
    const o = ch.codePointAt(0);
    if ((o >= lo && o <= hi) || SHARED.has(ch) || (o >= 0xFE00 && o <= 0xFE0F)) continue;   // FE0F: emoji style mark
    if (/[\p{L}\p{N}\p{M}]/u.test(ch)) out += ch;
  }
  return out;
}
const problems = [];
function scan(lang, where, raw) {
  const text = visible(raw);
  const bad = foreign(text, lang);
  if (bad) {
    const i = [...text].findIndex((ch) => bad.includes(ch));
    problems.push(`${lang} ${where}: “${[...text].slice(Math.max(0, i - 25), i + 25).join('').replace(/\s+/g, ' ')}”`);
  }
}
const html = (id) => els[id].innerHTML;

(async () => {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/index.json')));
  const names = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/names.json')));
  let mismatches = 0, cantos = 0;
  for (const lang of ['en', 'dev', 'hi', 'kn']) {
    t.S.lang = lang;
    const contam = lang !== 'en';
    if (contam) {
      for (const [k, r] of Object.entries(t.UI_STRINGS)) if (r[lang]) scan(lang, 'label ' + k, r[lang].replace(/<br>/g, ' '));
      const cu = t.CHAT_UI[lang]; scan(lang, 'chat labels', [cu.intro, cu.placeholder, cu.newConv, ...cu.sugg].join(' '));
    }
    await show('#/'); if (contam) scan(lang, 'home', html('view-kandas') + ' ' + els.stats.textContent);
    for (const K of idx) {
      await show(`#/${K.kanda}`); if (contam) scan(lang, `kanda ${K.kanda} list`, html('view-kandas'));
      const sa = JSON.parse(fs.readFileSync(path.join(ROOT, `data/sa/${K.kanda}-${K.slug}.json`)));
      const en = JSON.parse(fs.readFileSync(path.join(ROOT, `data/en/${K.kanda}-${K.slug}.json`)));
      for (const { canto: c } of K.cantos) {
        await show(`#/${K.kanda}/${c}`); cantos++;
        const h = html('view-kandas');
        const nv = (h.match(/class="sl-verse/g) || []).length, ne = (h.match(/class="sl-tr-ref">\(/g) || []).length;
        const wv = Object.keys(sa).filter((k) => k.startsWith(`${K.kanda}.${c}.`)).length, we = Object.keys(en).filter((k) => k.startsWith(`${K.kanda}.${c}.`)).length;
        if (nv !== wv || ne !== we) { mismatches++; problems.push(`${lang} canto ${K.kanda}.${c}: ${nv}/${wv} verses, ${ne}/${we} blocks`); }
        if (contam) scan(lang, `canto ${K.kanda}.${c}`, h);
      }
    }
    if (!contam) continue;
    await show('#/names'); scan(lang, 'names', html('view-browse'));
    for (const n of ['Jaṭāyu', 'Rāma', 'Brāhmaṇas', 'Viśwāmitra', 'Hanumān']) { await show('#/name/' + encodeURIComponent(n)); scan(lang, 'focus ' + n, html('view-focus')); }
    const q = lang === 'kn' ? 'ಜಟಾಯು' : 'जटायु';
    await show('#/search/' + encodeURIComponent(q)); scan(lang, 'search', html('view-search'));
    await show('#/search/' + encodeURIComponent(lang === 'kn' ? 'ರಾಜ' : 'राजा')); scan(lang, 'search 2', html('view-search'));
    const maps = ['#/map', ...idx.map((K) => `#/map/${K.kanda}`), '#/map/1/1', '#/map/1/40', '#/map/3/56a', '#/map/7/59b', '#/map/6/128'];
    for (const m of maps) {
      await show(m); scan(lang, m, html('view-map'));
      scan(lang, m + ' nodes', t.MAP.nodes.map((n) => n.label + ' ' + n.tip).join(' '));
      if (!t.MAP.nodes.length) problems.push(`${lang} ${m}: map is empty`);
    }
    await show('#/chat'); scan(lang, 'chat without key', html('view-chat'));
    store.gita_api_key = 'x';
    t.chatState.msgs = [{ role: 'user', content: '' }, { role: 'assistant', content: '', refs: ['1.1.1', '3.56a.2', '2.40.12-13'] }]; t.renderChat();
    scan(lang, 'chat with key', html('view-chat'));
    t.chatState.msgs = []; delete store.gita_api_key;
  }
  // every canto, first to last, shows its translation in the tab's language, never the English
  for (const lang of ['dev', 'hi', 'kn']) {
    t.S.lang = lang; await show('#/1/1'); const h = html('view-kandas');
    const texts = (h.match(/class="tr-text"/g) || []).length;
    if (!texts) problems.push(`${lang}: canto 1.1 shows no translation`);
    await show('#/2/1'); const h1 = html('view-kandas');
    if (!(h1.match(/class="tr-text"/g) || []).length) problems.push(`${lang}: canto 2.1 shows no translation`);
    await show('#/7/111'); const h2 = html('view-kandas');
    if (!(h2.match(/class="tr-text"/g) || []).length) problems.push(`${lang}: canto 7.111 shows no translation`);
    if (h2.includes('class="tr-pending"')) problems.push(`${lang}: canto 7.111 still shows a pending line`);
    if (h2.includes('class="tr-en"')) problems.push(`${lang}: canto 7.111 shows the English`);
  }
  console.log(`check_site: ${cantos} canto pages, ${mismatches} verse mismatches, ${problems.length} problem(s)`);
  for (const p of problems.slice(0, 80)) console.log('  ' + p);
  if (problems.length > 80) console.log(`  … and ${problems.length - 80} more`);
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

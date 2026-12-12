/* Vālmīki Rāmāyaṇa viewer, laid out like the Bhagavadgita viewer.
   Every verse, translation, heading, note and name shown here comes from the Gita Press book
   (data/*.json, made by tools/). The code only arranges it. */
'use strict';
const $ = (id) => document.getElementById(id);
const cache = {};
const get = (p) => cache[p] || (cache[p] = fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KANDA_NAMES = { 1: ['Bālakāṇḍa', 'बालकाण्डम्', 'ಬಾಲಕಾಂಡ'], 2: ['Ayodhyākāṇḍa', 'अयोध्याकाण्डम्', 'ಅಯೋಧ್ಯಾಕಾಂಡ'], 3: ['Araṇyakāṇḍa', 'अरण्यकाण्डम्', 'ಅರಣ್ಯಕಾಂಡ'],
  4: ['Kiṣkindhākāṇḍa', 'किष्किन्धाकाण्डम्', 'ಕಿಷ್ಕಿಂಧಾಕಾಂಡ'], 5: ['Sundarakāṇḍa', 'सुन्दरकाण्डम्', 'ಸುಂದರಕಾಂಡ'], 6: ['Yuddhakāṇḍa', 'युद्धकाण्डम्', 'ಯುದ್ಧಕಾಂಡ'], 7: ['Uttarakāṇḍa', 'उत्तरकाण्डम्', 'ಉತ್ತರಕಾಂಡ'] };
const LANG_IDX = { en: 0, dev: 1, hi: 1, kn: 2 };
const SCRIPT_DIR = { en: 'iast', dev: 'sa', hi: 'sa', kn: 'kn' };
/* Draft translations of the book's English, one verse-keyed file per language (data/tr/), awaiting native review */
const TR_DIR = { dev: 'sa', hi: 'hi', kn: 'kn' };
const DIGITS = { en: '0123456789', dev: '०१२३४५६७८९', hi: '०१२३४५६७८९', kn: '೦೧೨೩೪೫೬೭೮೯' };

const UI_STRINGS = {
  brandName:    { en: 'Vālmīki <em>Rāmāyaṇa</em>', dev: 'वाल्मीकिरामायणम्', hi: 'वाल्मीकि रामायण', kn: 'ವಾಲ್ಮೀಕಿ ರಾಮಾಯಣ' },
  brandCrumb:   { en: 'Gita Press', dev: 'गीताप्रेस', hi: 'गीताप्रेस', kn: 'ಗೀತಾಪ್ರೆಸ್' },
  navKandas:    { en: 'Kāṇḍas', dev: 'काण्डानि', hi: 'काण्ड', kn: 'ಕಾಂಡಗಳು' },
  navBrowse:    { en: 'Names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  navFocus:     { en: 'Focus', dev: 'विवरणम्', hi: 'विवरण', kn: 'ವಿವರಣೆ' },
  navChat:      { en: 'Chat', dev: 'संवादः', hi: 'संवाद', kn: 'ಸಂವಾದ' },
  searchPlaceholder: { en: 'Search names and verses…', dev: 'नामानि श्लोकान् वा अन्विष्यतु…', hi: 'नाम या श्लोक खोजें…', kn: 'ಹೆಸರು, ಶ್ಲೋಕಗಳನ್ನು ಹುಡುಕಿ…' },
  all:          { en: 'All', dev: 'सर्वम्', hi: 'सभी', kn: 'ಎಲ್ಲ' },
  allKandas:    { en: 'All Kāṇḍas', dev: 'सर्वाणि काण्डानि', hi: 'सभी काण्ड', kn: 'ಎಲ್ಲ ಕಾಂಡಗಳು' },
  cantos:       { en: 'cantos', dev: 'सर्गाः', hi: 'सर्ग', kn: 'ಸರ್ಗಗಳು' },
  canto:        { en: 'Canto', dev: 'सर्गः', hi: 'सर्ग', kn: 'ಸರ್ಗ' },
  shlokas:      { en: 'shlokas', dev: 'श्लोकाः', hi: 'श्लोक', kn: 'ಶ್ಲೋಕಗಳು' },
  names:        { en: 'names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  places:       { en: 'places', dev: 'स्थानानि', hi: 'स्थान', kn: 'ಸ್ಥಳಗಳು' },
  jumpToCanto:  { en: 'Canto:', dev: 'सर्गः:', hi: 'सर्ग:', kn: 'ಸರ್ಗ:' },
  jumpToVerse:  { en: 'Jump to Verse:', dev: 'श्लोकं गच्छतु:', hi: 'श्लोक पर जाएँ:', kn: 'ಶ್ಲೋಕಕ್ಕೆ ಹೋಗಿ:' },
  onlyShlokas:  { en: 'Only Shlokas', dev: 'केवल-श्लोकाः', hi: 'केवल श्लोक', kn: 'ಕೇವಲ ಶ್ಲೋಕಗಳು' },
  shlokasTr:    { en: 'Shlokas + Translation', dev: 'स-अनुवाद', hi: 'श्लोक + अनुवाद', kn: 'ಶ್ಲೋಕ + ಅನುವಾದ' },
  showTr:       { en: 'Show Translation ▾', dev: 'अनुवादं दर्शयतु ▾', hi: 'अनुवाद दिखाएँ ▾', kn: 'ಅನುವಾದ ನೋಡಿ ▾' },
  hideTr:       { en: 'Hide Translation ▴', dev: 'अनुवादं गोपयतु ▴', hi: 'अनुवाद छिपाएँ ▴', kn: 'ಅನುವಾದ ಮುಚ್ಚಿ ▴' },
  notes:        { en: 'Notes', dev: 'टिप्पण्यः', hi: 'टिप्पणियाँ', kn: 'ಟಿಪ್ಪಣಿಗಳು' },
  prev:         { en: '‹ Previous canto', dev: '‹ पूर्वसर्गः', hi: '‹ पिछला सर्ग', kn: '‹ ಹಿಂದಿನ ಸರ್ಗ' },
  next:         { en: 'Next canto ›', dev: 'उत्तरसर्गः ›', hi: 'अगला सर्ग ›', kn: 'ಮುಂದಿನ ಸರ್ಗ ›' },
  noMatch:      { en: 'Nothing matches', dev: 'न किमपि सम्मतम्', hi: 'कुछ नहीं मिला', kn: 'ಯಾವುದೂ ಹೊಂದಿಲ್ಲ' },
  pickName:     { en: 'Pick a name from Names, or a name under a verse, to see every verse where it appears.', dev: 'नामानि इत्यतः नाम चिनोतु।', hi: 'जिस नाम के सभी श्लोक देखने हों, उसे नाम सूची से या किसी श्लोक के नीचे से चुनें।', kn: 'ಹೆಸರುಗಳು ಪಟ್ಟಿಯಿಂದ ಒಂದು ಹೆಸರನ್ನು ಆರಿಸಿ.' },
  showMore:     { en: 'Show more', dev: 'अधिकं दर्शयतु', hi: 'और दिखाएँ', kn: 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ' },
  loading:      { en: 'Loading…', dev: 'प्रतीक्षताम्…', hi: 'लोड हो रहा है…', kn: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…' },
  inNames:      { en: 'Names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  inVerses:     { en: 'Verses', dev: 'श्लोकाः', hi: 'श्लोक', kn: 'ಶ್ಲೋಕಗಳು' },
  noSanskrit:   { en: 'The book prints this translation without its Sanskrit verse.', dev: 'अत्र ग्रन्थे मूलश्लोकः न मुद्रितः।', hi: 'पुस्तक में इस अनुवाद के साथ मूल श्लोक मुद्रित नहीं है।', kn: 'ಪುಸ್ತಕದಲ್ಲಿ ಈ ಅನುವಾದಕ್ಕೆ ಮೂಲ ಶ್ಲೋಕ ಮುದ್ರಿತವಾಗಿಲ್ಲ.' },
  trDraft:      { en: '', dev: 'संस्कृतानुवादः (ग्रन्थस्य आङ्ग्लानुवादात्, प्रारूपम्)', hi: 'हिंदी अनुवाद (पुस्तक के अंग्रेज़ी अनुवाद से, मसौदा)', kn: 'ಕನ್ನಡ ಅನುವಾದ (ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಿಂದ, ಕರಡು)' },
  trPending:    { en: '', dev: 'अनुवादः प्रतीक्षते, अधः ग्रन्थस्य आङ्ग्लानुवादः', hi: 'अनुवाद अभी बाकी है, नीचे पुस्तक का अंग्रेज़ी अनुवाद है', kn: 'ಅನುವಾದ ಇನ್ನೂ ಬಾಕಿ ಇದೆ, ಕೆಳಗೆ ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದವಿದೆ' },
  trNotice:     { en: '', dev: 'अयम् अनुवादः ग्रन्थस्य (गीताप्रेस) आङ्ग्लानुवादात् कृतं प्रारूपम्। मातृभाषिभिः परीक्षणं शिष्टम्।', hi: 'यह अनुवाद पुस्तक (गीताप्रेस) के अंग्रेज़ी अनुवाद से बनाया गया मसौदा है। मातृभाषी पाठक द्वारा जाँच अभी बाकी है।', kn: 'ಈ ಅನುವಾದವು ಪುಸ್ತಕದ (ಗೀತಾಪ್ರೆಸ್) ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಿಂದ ಮಾಡಿದ ಕರಡು. ಮಾತೃಭಾಷಿಗರಿಂದ ಪರಿಶೀಲನೆ ಇನ್ನೂ ಬಾಕಿ ಇದೆ.' },
  translationEn:{ en: '', dev: 'आङ्ग्लानुवादः (ग्रन्थात्)', hi: 'अंग्रेज़ी अनुवाद (पुस्तक से)', kn: 'ಇಂಗ್ಲಿಷ್ ಅನುವಾದ (ಪುಸ್ತಕದಿಂದ)' },
};
const UI = (k) => { const r = UI_STRINGS[k]; return r ? (r[S.lang] !== undefined ? r[S.lang] : r.en) : k; };

const S = { lang: localStorage.getItem('vr-lang') || 'en', view: 'kandas', kanda: 0, canto: null, verse: null, name: null, q: '',
  showTr: localStorage.getItem('vr-tr') !== '0', limit: 150 };
let INDEX = null, NAMES = null, BLOCK_NAMES = null;

const num = (n) => String(n).replace(/\d/g, (d) => DIGITS[S.lang][d]);
const rangeOf = (key) => { const last = key.split('.').pop(); const [a, b] = last.split('-').map(Number); return [a, b || a]; };
const kandaFile = (n) => { const k = INDEX.find((x) => x.kanda === n); return `${n}-${k.slug}.json`; };
const refLabel = (key) => 'VR ' + key.replace('-', '–');

/* ---------- routing: #/k/canto/verse, #/names, #/name/X, #/chat ---------- */
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  S.verse = null;
  if (parts[0] === 'names') { S.view = 'browse'; }
  else if (parts[0] === 'name') { S.view = 'focus'; S.name = parts[1] || S.name; S.limit = 150; }
  else if (parts[0] === 'chat') { S.view = 'chat'; }
  else if (parts[0] === 'search') { S.view = 'search'; S.q = parts[1] || ''; $('q').value = S.q; }
  else { S.view = 'kandas'; S.kanda = Number(parts[0]) || 0; S.canto = parts[1] || null; S.verse = parts[2] || null; }
  for (const b of document.querySelectorAll('#view-tabs button')) b.classList.toggle('on', b.dataset.view === S.view);
  for (const v of ['kandas', 'browse', 'focus', 'search', 'chat']) $('view-' + v).hidden = v !== S.view;
  $('search-bar').hidden = S.view === 'chat';
  render();
}

function setLang(lang) {
  S.lang = lang; localStorage.setItem('vr-lang', lang);
  document.body.classList.remove('lang-en', 'lang-dev', 'lang-hi', 'lang-kn');
  document.body.classList.add('lang-' + lang);
  for (const b of document.querySelectorAll('#lang-tabs button')) b.classList.toggle('on', b.dataset.lang === lang);
  $('q').placeholder = UI('searchPlaceholder');
  const nav = { kandas: 'navKandas', browse: 'navBrowse', focus: 'navFocus', chat: 'navChat' };
  for (const b of document.querySelectorAll('#view-tabs button[data-view]')) b.textContent = UI(nav[b.dataset.view]);
  document.querySelector('header .brand .name').innerHTML = UI('brandName');
  document.querySelector('header .brand .crumb').textContent = UI('brandCrumb');
  render();
}

async function render() {
  try {
    if (!INDEX) INDEX = await get('data/index.json');
    if (S.view === 'kandas') await renderKandas();
    else if (S.view === 'browse') await renderBrowse();
    else if (S.view === 'focus') await renderFocus();
    else if (S.view === 'search') await renderSearch();
    else if (S.view === 'chat') renderChat();
    const verses = INDEX.reduce((a, k) => a + k.verses, 0), cantos = INDEX.reduce((a, k) => a + k.cantos.length, 0);
    $('stats').textContent = `${num(INDEX.length)} ${UI('navKandas')} · ${num(cantos)} ${UI('cantos')} · ${num(verses)} ${UI('shlokas')}` + (NAMES ? ` · ${num(Object.keys(NAMES).length)} ${UI('names')}` : '');
  } catch (e) { console.error(e); }
}

async function loadTr(f) {
  if (!TR_DIR[S.lang]) return {};
  try { return await get(`data/tr/${TR_DIR[S.lang]}/${f}`); } catch (e) { return {}; }
}

async function loadNames() {
  if (NAMES) return;
  NAMES = await get('data/names.json');
  BLOCK_NAMES = {};
  for (const [name, keys] of Object.entries(NAMES)) for (const k of keys) (BLOCK_NAMES[k] = BLOCK_NAMES[k] || []).push(name);
}

/* Devanāgarī headings in Kannada letters, the same letter-for-letter mapping as tools/transliterate.py */
const devToKn = (s) => String(s || '').replace(/ॐ/g, 'ಓಂ').replace(/[ऀ-ॣ०-ॿ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x380));
const headSa = (s) => (S.lang === 'kn' ? devToKn(s) : s);
const kandaLabel = (n) => KANDA_NAMES[n][LANG_IDX[S.lang]];

function kandaGrid(sel) {
  return '<div class="ch-grid">' +
    `<button class="ch-btn ch-btn-all${sel === 0 ? ' active' : ''}" onclick="go('#/')">${esc(UI('all'))}</button>` +
    [1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="ch-btn${n === sel ? ' active' : ''}" title="${esc(KANDA_NAMES[n][0])}" onclick="go('#/${n}')">${num(n)}</button>`).join('') +
    '</div>';
}

async function renderKandas() {
  const root = $('view-kandas');
  const sel = S.kanda;
  if (!sel) {
    root.innerHTML = kandaGrid(0) + `<div class="ch-list-wrap"><div class="ch-hd">${esc(UI('allKandas'))}</div>` +
      INDEX.map((k) => `<div class="ch-concept-row"><span class="ch-concept-label" onclick="go('#/${k.kanda}')">${num(k.kanda)}. ${esc(kandaLabel(k.kanda))}</span><span class="ch-verses">${num(k.cantos.length)} ${esc(UI('cantos'))} · ${num(k.verses)} ${esc(UI('shlokas'))}</span></div>`).join('') +
      `</div><div class="about">The Sanskrit text and the English translation are those of the Gita Press edition, Śrīmad Vālmīki-Rāmāyaṇa (With Sanskrit Text and English Translation). Nothing is added to the book. The Sanskrit shows in IAST under EN, in Devanāgarī under देव and in Kannada letters under ಕನ್ನಡ; the translation is the book's English under EN. Under देव, हिंदी and ಕನ್ನಡ the translation is being turned from the book's English into Sanskrit, Hindi and Kannada, one canto at a time; these are drafts awaiting review by native readers, and the English shows wherever a canto is not done yet.</div>`;
    return;
  }
  const k = INDEX.find((x) => x.kanda === sel);
  if (!k) { root.innerHTML = kandaGrid(sel) + '<div class="empty">—</div>'; return; }
  if (!S.canto) {
    const trK = await loadTr(kandaFile(sel));
    if (S.view !== 'kandas' || S.kanda !== sel || S.canto) return;
    root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap"><div class="ch-hd">${num(sel)}. ${esc(kandaLabel(sel))}</div><div class="ch-sub">${num(k.cantos.length)} ${esc(UI('cantos'))} · ${num(k.verses)} ${esc(UI('shlokas'))}</div>` +
      k.cantos.map((c) => `<div class="ch-concept-row"><span><span class="ch-concept-label" onclick="go('#/${sel}/${c.canto}')">${esc(S.lang === 'en' ? c.heading_en : headSa(c.heading_sa))}</span><div class="excerpt">${esc(trK[`${sel}.${c.canto}.title`] || c.title_en)}</div></span><span class="ch-verses">${num(c.verses)}</span></div>`).join('') + '</div>';
    window.scrollTo(0, 0);
    return;
  }
  root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap"><div class="empty">${esc(UI('loading'))}</div></div>`;
  const f = kandaFile(sel);
  const [text, en, cantos, notes, tr] = await Promise.all([get(`data/${SCRIPT_DIR[S.lang]}/${f}`), get(`data/en/${f}`), get(`data/cantos/${f}`), get(`data/notes/${f}`), loadTr(f), loadNames()]);
  if (S.view !== 'kandas' || S.kanda !== sel) return;
  const at = cantos.findIndex((x) => String(x.canto) === String(S.canto));
  const info = cantos[at];
  if (!info) { root.innerHTML = kandaGrid(sel) + '<div class="empty">—</div>'; return; }
  const pre = `${sel}.${S.canto}.`;
  const verses = Object.keys(text).filter((x) => x.startsWith(pre)).map((x) => Number(x.slice(pre.length))).sort((a, b) => a - b);
  const blocks = Object.keys(en).filter((x) => x.startsWith(pre)).map((x) => ({ key: x, r: rangeOf(x) })).sort((a, b) => a.r[0] - b.r[0]);
  const collapsed = S.showTr ? '' : ' collapsed';
  const trBlock = (b) => {
    const label = b.r[0] === b.r[1] ? num(b.r[0]) : `${num(b.r[0])}–${num(b.r[1])}`;
    const chips = (BLOCK_NAMES[b.key] || []).map((n) => `<span class="sl-concept-chip" onclick="go('#/name/${encodeURIComponent(n)}')">${esc(n)}</span>`).join('');
    const t = tr[b.key];
    const body = t ? `<div class="tr-text">${esc(t)}</div>` : (TR_DIR[S.lang] ? `<div class="tr-pending">${esc(UI('trPending'))}</div>` : '') + `<div class="tr-en">${esc(en[b.key])}</div>`;
    return `<div><span class="sl-tr-ref">(${label})</span>${body}</div>` + (chips ? `<div class="sl-concepts">${chips}</div>` : '');
  };
  const trHtml = (id, bs) => !bs.length ? '' :
    `<button class="sl-toggle-btn" onclick="toggleTr('${id}')" id="btn-${id}">${esc(UI(S.showTr ? 'hideTr' : 'showTr'))}</button>` +
    `<div class="sl-meaning${collapsed}" id="tr-${id}">${trHead(bs)}${bs.map(trBlock).join('')}</div>`;
  const trHead = (bs) => { const lab = bs.every((b) => tr[b.key]) ? UI('trDraft') : UI('translationEn'); return lab ? `<div class="sl-tr-ref">${esc(lab)}</div>` : ''; };
  let cards = '', bi = 0;
  for (const v of verses) {
    const orphans = [];
    while (bi < blocks.length && blocks[bi].r[1] < v) orphans.push(blocks[bi++]);
    for (const b of orphans) cards += `<div class="sl-card orphan" id="card-o${b.r[0]}"><div class="sl-ref">${esc(refLabel(b.key))}</div><div class="excerpt">${esc(UI('noSanskrit'))}</div>${trHtml('o' + b.r[0], [b])}</div>`;
    const mine = [];
    while (bi < blocks.length && blocks[bi].r[1] === v) mine.push(blocks[bi++]);
    const verse = esc(text[pre + v]).replace(/(॥|\|\|)\s*$/, (m, bar) => `${bar} <span class="sl-num">${num(v)}</span> ${bar}`);
    cards += `<div class="sl-card" id="card-${v}"><div class="sl-ref">${esc(refLabel(pre + v))}</div><div class="sl-verse${S.lang === 'kn' ? ' kn' : ''}">${verse}</div>${trHtml(String(v), mine)}</div>`;
  }
  while (bi < blocks.length) { const b = blocks[bi++]; cards += `<div class="sl-card orphan"><div class="sl-ref">${esc(refLabel(b.key))}</div>${trHtml('o' + b.r[0], [b])}</div>`; }
  const cantoOpts = cantos.map((c) => `<option value="${c.canto}"${String(c.canto) === String(S.canto) ? ' selected' : ''}>${esc(S.lang === 'en' ? c.heading_en : headSa(c.heading_sa))}</option>`).join('');
  const verseOpts = verses.map((v) => `<option value="${v}">${num(v)}</option>`).join('');
  const ns = notes[`${sel}.${S.canto}`] || [];
  const prev = cantos[at - 1], next = cantos[at + 1];
  root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap">
    <div class="ch-hd">${num(sel)}. ${esc(kandaLabel(sel))}</div>
    <div class="ch-controls">
      <div class="ch-select-wrap"><span>${esc(UI('jumpToCanto'))}</span><select class="sh-dropdown" onchange="go('#/${sel}/'+this.value)">${cantoOpts}</select></div>
      <div class="ch-select-wrap"><span>${esc(UI('jumpToVerse'))}</span><select class="sh-dropdown" onchange="if(this.value){const c=document.getElementById('card-'+this.value);if(c)c.scrollIntoView({behavior:'smooth',block:'center'});this.value='';}"><option value="">--</option>${verseOpts}</select></div>
      <div class="ch-toggle-group">
        <button class="ch-toggle-btn${!S.showTr ? ' active' : ''}" id="global-only" onclick="setGlobalTr(false)">${esc(UI('onlyShlokas'))}</button>
        <button class="ch-toggle-btn${S.showTr ? ' active' : ''}" id="global-tr" onclick="setGlobalTr(true)">${esc(UI('shlokasTr'))}</button>
      </div>
    </div>
    <div class="canto-head"><div class="h-sa">${esc(headSa(info.heading_sa))}</div><div class="h-en">${esc(info.heading_en)}</div><div class="t-en">${esc(tr[`${sel}.${S.canto}.title`] || (info.title_en || []).join(' '))}</div></div>
    ${blocks.some((b) => tr[b.key]) ? `<div class="tr-notice">${esc(UI('trNotice'))}</div>` : ''}
    <div class="ch-section-hd">${esc(UI('canto'))} ${esc(S.canto)} · ${num(verses.length)} ${esc(UI('shlokas'))}</div>
    ${cards}
    <div class="colophon"><div class="c-sa">${esc(headSa(info.colophon_sa || ''))}</div><div>${esc(tr[`${sel}.${S.canto}.colophon`] || (info.colophon_en || []).join(' '))}</div></div>
    ${info.kanda_end_sa || info.kanda_end_en ? `<div class="colophon"><div class="c-sa">${esc(headSa(info.kanda_end_sa || '')).replace(/\n/g, '<br>')}</div><div>${esc(info.kanda_end_en || '').replace(/\n/g, '<br>')}</div></div>` : ''}
    ${ns.length ? `<div class="notes"><div class="ch-section-hd">${esc(UI('notes'))}</div>${ns.map((x) => `<p>${esc(x.text)}</p>`).join('')}</div>` : ''}
    <div class="pager"><span>${prev ? `<button class="ch-toggle-btn" onclick="go('#/${sel}/${prev.canto}')">${esc(UI('prev'))}</button>` : ''}</span><span>${next ? `<button class="ch-toggle-btn" onclick="go('#/${sel}/${next.canto}')">${esc(UI('next'))}</button>` : ''}</span></div>
  </div>`;
  let target = null;
  if (S.verse) {
    const v = Number(S.verse);
    target = $('card-' + v) || $('card-o' + v) || [...root.querySelectorAll('.sl-card[id^="card-"]')].filter((c) => Number(c.id.replace(/\D/g, '')) <= v).pop();
  }
  if (target) { target.classList.add('target'); target.scrollIntoView({ block: 'center' }); } else window.scrollTo(0, 0);
}

window.go = go;
window.toggleTr = (id) => {
  const el = $('tr-' + id), btn = $('btn-' + id);
  if (el && btn) { const c = el.classList.toggle('collapsed'); btn.textContent = UI(c ? 'showTr' : 'hideTr'); }
};
window.setGlobalTr = (show) => {
  S.showTr = show; localStorage.setItem('vr-tr', show ? '1' : '0');
  $('global-only').classList.toggle('active', !show); $('global-tr').classList.toggle('active', show);
  for (const el of document.querySelectorAll('.sl-meaning')) el.classList.toggle('collapsed', !show);
  for (const b of document.querySelectorAll('.sl-toggle-btn')) b.textContent = UI(show ? 'hideTr' : 'showTr');
};

/* ---------- Names (Browse) and Focus ---------- */
const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const letterOf = (t) => t.normalize('NFD')[0].toUpperCase();

async function renderBrowse() {
  const root = $('view-browse');
  await loadNames();
  const groups = {};
  for (const t of Object.keys(NAMES)) (groups[letterOf(t)] = groups[letterOf(t)] || []).push(t);
  const letters = Object.keys(groups).sort();
  root.innerHTML = '<div class="letters">' + letters.map((l) => `<button class="ch-btn" onclick="document.getElementById('l-${l}').scrollIntoView()">${l}</button>`).join('') + '</div>' +
    `<div class="about" style="padding-top:10px">Names as the book's English prints them, each with the verses where it appears. Spellings are kept exactly as printed, so one name can appear under more than one spelling.</div>` +
    letters.map((l) => `<section class="tier-section" id="l-${l}"><div class="tier-head"><span class="tier-dot" style="background:var(--rust)"></span><span class="tier-name">${l}</span><span class="tier-count">${groups[l].length}</span></div></section><ul class="entry-list">` +
      groups[l].map((t) => `<li onclick="go('#/name/${encodeURIComponent(t)}')"><div><div class="label">${esc(t)}</div></div><div class="ref">${NAMES[t].length}</div></li>`).join('') + '</ul>').join('');
}

async function loadEnglish(kandas) {
  const out = {};
  for (const [n, d] of await Promise.all(kandas.map(async (n) => [n, await get(`data/en/${kandaFile(n)}`)]))) Object.assign(out, d);
  return out;
}
function sentencesWith(text, word) {
  const parts = String(text).split(/(?<=[.!?;])\s+/);
  const hits = parts.filter((p) => p.includes(word));
  return (hits.length ? hits : parts.slice(0, 1)).join(' … ');
}
function highlightWord(s, w) {
  if (!w) return esc(s);
  const out = []; let i = 0; const lo = s.toLowerCase(), wl = w.toLowerCase();
  for (let j = lo.indexOf(wl); j >= 0; j = lo.indexOf(wl, i)) { out.push(esc(s.slice(i, j)), '<span class="hl">', esc(s.slice(j, j + w.length)), '</span>'); i = j + w.length; }
  out.push(esc(s.slice(i))); return out.join('');
}

async function renderFocus() {
  const root = $('view-focus');
  await loadNames();
  const name = S.name;
  if (!name || !NAMES[name]) { root.innerHTML = `<div class="empty">${esc(UI('pickName'))}</div>`; return; }
  const places = NAMES[name];
  const kandas = [...new Set(places.map((k) => Number(k.split('.')[0])))];
  root.innerHTML = `<article class="focus-card"><h1>${esc(name)}</h1><div class="subtitle">${num(places.length)} ${esc(UI('places'))}</div></article><div class="empty">${esc(UI('loading'))}</div>`;
  const en = await loadEnglish(kandas);
  if (S.view !== 'focus' || S.name !== name) return;
  const shown = places.slice(0, S.limit);
  let html = `<article class="focus-card"><h1>${esc(name)}</h1><div class="subtitle">${num(places.length)} ${esc(UI('places'))}</div>` +
    `<div class="refs">${kandas.map((n) => `${esc(kandaLabel(n))} ${num(places.filter((k) => k.startsWith(n + '.')).length)}`).join(' · ')}</div></article><div class="ch-list-wrap">`;
  let lastK = 0;
  for (const key of shown) {
    const [kn, c, v] = key.split('.');
    if (Number(kn) !== lastK) { lastK = Number(kn); html += `<div class="ch-section-hd">${num(kn)}. ${esc(kandaLabel(lastK))}</div>`; }
    html += `<div class="place-row"><span class="ch-concept-label" onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(refLabel(key))}</span><div class="excerpt">${highlightWord(sentencesWith(en[key], name), name)}</div></div>`;
  }
  if (places.length > shown.length) html += `<button class="ch-toggle-btn more-btn" onclick="S.limit+=300;renderFocus()">${esc(UI('showMore'))} (${num(places.length - shown.length)})</button>`;
  root.innerHTML = html + '</div>';
}

/* ---------- Search ---------- */
async function renderSearch() {
  const root = $('view-search');
  const q = S.q.trim();
  if (q.length < 2) { root.innerHTML = ''; return; }
  await loadNames();
  const fq = fold(q);
  const nameHits = Object.keys(NAMES).filter((t) => fold(t).includes(fq)).slice(0, 60);
  root.innerHTML = `<div class="empty">${esc(UI('loading'))}</div>`;
  const all = INDEX.map((k) => k.kanda);
  const [en, ...texts] = await Promise.all([loadEnglish(all), ...all.map((n) => get(`data/${SCRIPT_DIR[S.lang]}/${kandaFile(n)}`))]);
  if (S.view !== 'search' || S.q.trim() !== q) return;
  const verseText = Object.assign({}, ...texts);
  const hits = [];
  const isLatin = /^[\x00-ɏḀ-ỿ\s]+$/.test(q);
  for (const [key, t] of Object.entries(en)) { if (fold(t).includes(fq)) hits.push({ key, kind: 'en', t }); if (hits.length >= 400) break; }
  for (const [key, t] of Object.entries(verseText)) {
    if (hits.length >= 600) break;
    if ((isLatin ? fold(t) : t).includes(isLatin ? fq : q)) hits.push({ key, kind: 'sa', t });
  }
  let html = '<div class="ch-list-wrap">';
  if (nameHits.length) html += `<div class="ch-section-hd">${esc(UI('inNames'))} (${num(nameHits.length)})</div><div class="sl-concepts">` +
    nameHits.map((n) => `<span class="sl-concept-chip" onclick="go('#/name/${encodeURIComponent(n)}')">${esc(n)} · ${NAMES[n].length}</span>`).join('') + '</div>';
  html += `<div class="ch-section-hd">${esc(UI('inVerses'))} (${num(hits.length)}${hits.length >= 400 ? '+' : ''})</div>`;
  const show = hits.slice(0, S.limit);
  for (const h of show) {
    const [kn, c, v] = h.key.split('.');
    let snip = h.t;
    if (h.kind === 'en') { const i = fold(snip).indexOf(fq); snip = (i > 120 ? '…' : '') + snip.slice(Math.max(0, i - 120), i + 220) + (i + 220 < snip.length ? '…' : ''); }
    const i2 = (h.kind === 'en' || isLatin) ? fold(snip).indexOf(fq) : snip.indexOf(q);
    const body = i2 >= 0 ? esc(snip.slice(0, i2)) + '<span class="hl">' + esc(snip.slice(i2, i2 + q.length)) + '</span>' + esc(snip.slice(i2 + q.length)) : esc(snip);
    html += `<div class="place-row"><span class="ch-concept-label" onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(refLabel(h.key))}</span><div class="excerpt${h.kind === 'sa' ? ' sl-verse' + (S.lang === 'kn' ? ' kn' : '') : ''}">${body}</div></div>`;
  }
  if (hits.length > show.length) html += `<button class="ch-toggle-btn more-btn" onclick="S.limit+=300;renderSearch()">${esc(UI('showMore'))}</button>`;
  if (!nameHits.length && !hits.length) html = `<div class="empty">${esc(UI('noMatch'))} "${esc(q)}".</div>`;
  root.innerHTML = html + '</div>';
}

/* ---------- Chat: answers only from verses of this book found for the question ----------
   Same set-up as the Gītā viewer: the reader's own Anthropic API key, kept in this browser
   (the same stored key the Gītā viewer uses on this site). */
const chatState = { msgs: [], loading: false };
let voiceRec = null, voiceMode = false;
const VOICE_LANGS = { en: 'en-IN', dev: 'hi-IN', hi: 'hi-IN', kn: 'kn-IN' };
const CHAT_MODEL = 'claude-sonnet-4-6';
const CHAT_UI = {
  en: { intro: 'Ask about the Vālmīki Rāmāyaṇa. Answers use only verses of this book (the Gita Press English translation), with their references.', placeholder: 'Ask about a person, event or verse…', newConv: '↺ New conversation',
        sugg: ['Who is Jaṭāyu?', 'Why does Rāma go to the forest?', 'How does Hanumān cross the sea?', 'What does Sītā say to Hanumān in the Aśoka grove?'] },
  dev: { intro: 'वाल्मीकिरामायणस्य विषये पृच्छतु। उत्तरं केवलं ग्रन्थस्य श्लोकेभ्यः।', placeholder: 'व्यक्तिं घटनां श्लोकं वा पृच्छतु…', newConv: '↺ नूतनः संवादः',
        sugg: ['जटायुः कः?', 'रामः वनं किमर्थं गच्छति?', 'हनुमान् समुद्रं कथं तरति?'] },
  hi: { intro: 'वाल्मीकि रामायण के बारे में पूछें। उत्तर केवल इस पुस्तक के श्लोकों से दिए जाते हैं।', placeholder: 'किसी व्यक्ति, घटना या श्लोक के बारे में पूछें…', newConv: '↺ नया संवाद',
        sugg: ['जटायु कौन हैं?', 'राम वन क्यों जाते हैं?', 'हनुमान समुद्र कैसे पार करते हैं?'] },
  kn: { intro: 'ವಾಲ್ಮೀಕಿ ರಾಮಾಯಣದ ಬಗ್ಗೆ ಕೇಳಿ. ಉತ್ತರಗಳು ಈ ಪುಸ್ತಕದ ಶ್ಲೋಕಗಳಿಂದ ಮಾತ್ರ.', placeholder: 'ವ್ಯಕ್ತಿ, ಘಟನೆ ಅಥವಾ ಶ್ಲೋಕದ ಬಗ್ಗೆ ಕೇಳಿ…', newConv: '↺ ಹೊಸ ಸಂವಾದ',
        sugg: ['ಜಟಾಯು ಯಾರು?', 'ರಾಮನು ಕಾಡಿಗೆ ಏಕೆ ಹೋಗುತ್ತಾನೆ?', 'ಹನುಮಂತನು ಸಮುದ್ರವನ್ನು ಹೇಗೆ ದಾಟುತ್ತಾನೆ?'] },
};
const LANG_LINE = {
  en: 'Write your answer in English. Give Sanskrit words in IAST.',
  dev: 'Write your answer in Sanskrit in Devanāgarī script.',
  hi: 'Write your answer in Hindi in Devanāgarī script.',
  kn: 'Write your answer in Kannada script.',
};
const STOP = new Set('the a an and or of to in on at by for with from is are was were be been who whom what when where why how which that this these those does did do done his her their its he she they it him them as into upon about tell me say says said there here than then also not no yes all any some one two'.split(' '));
let CORPUS = null;
async function corpus() {
  if (CORPUS) return CORPUS;
  const en = await loadEnglish(INDEX.map((k) => k.kanda));
  const docs = Object.entries(en).map(([key, t]) => ({ key, t, w: new Set(fold(t).match(/[a-z]{3,}/g) || []) }));
  const df = {}; for (const d of docs) for (const w of d.w) df[w] = (df[w] || 0) + 1;
  return (CORPUS = { docs, df, n: docs.length });
}
function retrieve(c, words, k = 28) {
  const terms = [...new Set(words.map(fold).flatMap((w) => w.match(/[a-z]{3,}/g) || []))].filter((w) => !STOP.has(w) && c.df[w]);
  const idf = Object.fromEntries(terms.map((w) => [w, Math.log(c.n / c.df[w])]));
  return c.docs.map((d) => ({ d, s: terms.reduce((a, w) => a + (d.w.has(w) ? idf[w] : 0), 0) })).filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.d).sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true }));
}
function getChatApiKey() { return (localStorage.getItem('gita_api_key') || '').replace(/\s+/g, ''); }
window.chatToggleKey = () => {
  const cur = getChatApiKey();
  const val = prompt(cur ? 'Update API key (leave blank to remove):' : 'Enter your Anthropic API key:', cur);
  if (val === null) return;
  const clean = val.replace(/\s+/g, '');
  if (clean) localStorage.setItem('gita_api_key', clean); else localStorage.removeItem('gita_api_key');
  renderChat();
};
function callApi(body) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://api.anthropic.com/v1/messages', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-api-key', getChatApiKey());
    xhr.setRequestHeader('anthropic-version', '2023-06-01');
    xhr.setRequestHeader('anthropic-dangerous-direct-browser-access', 'true');
    xhr.timeout = 60000;
    xhr.onload = () => {
      if (xhr.status === 401) return reject(new Error('Invalid API key (401). Tap the key icon to re-enter it.'));
      if (xhr.status === 429) return reject(new Error('Rate limit reached. Wait a moment and try again.'));
      if (xhr.status >= 400) return reject(new Error('API error ' + xhr.status + ': ' + xhr.responseText.slice(0, 150)));
      try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(new Error('Bad response from API')); }
    };
    xhr.onerror = () => reject(new Error('Network error: cannot reach api.anthropic.com'));
    xhr.ontimeout = () => reject(new Error('Request timed out (60s). Try again.'));
    xhr.send(JSON.stringify(body));
  });
}
const textOf = (data) => ((data.content || []).find((b) => b.type === 'text') || {}).text || '';
window.chatSend = async (text) => {
  const inp = $('chat-input');
  const q = (text || (inp && inp.value) || '').trim();
  if (!q || chatState.loading || !getChatApiKey()) return;
  if (inp) inp.value = '';
  if (text) voiceMode = false;
  chatState.msgs.push({ role: 'user', content: q });
  chatState.loading = true; renderChat();
  try {
    const c = await corpus();
    // 1. turn the question (in any of the three languages) into English search words for the book's translation
    const kw = textOf(await callApi({ model: CHAT_MODEL, max_tokens: 120,
      system: 'You turn a question about the Valmiki Ramayana into search words for finding the answering verses in an English translation that spells names in IAST (Rāma, Sītā, Hanumān). Reply with search words only, separated by spaces: the names in IAST and in plain letters, and the key English words.',
      messages: [{ role: 'user', content: chatState.msgs.filter((m) => m.role === 'user').slice(-3).map((m) => m.content).join('\n') }] }));
    const found = retrieve(c, (kw + ' ' + q).split(/\s+/));
    // 2. answer from those verses only
    const passages = found.map((d) => `[VR ${d.key}] ${d.t}`).join('\n\n');
    const system = `You answer questions about the Vālmīki Rāmāyaṇa using ONLY the passages below. They are verses of the Gita Press edition's English translation, each labelled with its reference (kāṇḍa.canto.verse).
Rules: Say only what the passages say. Do not use any other knowledge of the Rāmāyaṇa or anything else, do not add interpretation or commentary, and do not compare with other texts, commentators or traditions. Give the reference (as VR 2.40.12) for every statement. If the passages do not answer the question, say plainly that the verses found do not answer it, and suggest asking with other words or a name.
${LANG_LINE[S.lang] || LANG_LINE.en}${voiceMode ? '\nThis answer will be read aloud: plain sentences, no markdown or lists.' : ''}

PASSAGES
${passages || '(no verses found)'}`;
    const reply = textOf(await callApi({ model: CHAT_MODEL, max_tokens: 2048, system, messages: chatState.msgs.map((m) => ({ role: m.role, content: m.content })) })) || '(no response)';
    chatState.msgs.push({ role: 'assistant', content: reply, refs: found.map((d) => d.key) });
    chatState.loading = false; renderChat();
    if (voiceMode && window.speechSynthesis) setTimeout(() => {
      const u = new SpeechSynthesisUtterance(reply.replace(/VR \d+\.\w+\.[\d–-]+/g, '').replace(/[#*_>`]/g, ''));
      u.lang = VOICE_LANGS[S.lang] || 'en-IN'; window.speechSynthesis.speak(u);
    }, 300);
  } catch (e) {
    chatState.msgs.push({ role: 'assistant', content: '⚠️ ' + (e.message || String(e)) });
    chatState.loading = false; renderChat();
  }
};
window.chatReset = () => { chatState.msgs = []; chatState.loading = false; renderChat(); };
window.startVoice = () => {
  if (window.speechSynthesis && window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const inp = $('chat-input'), mic = $('chat-mic');
  if (!SR) { if (inp) inp.placeholder = 'Voice not supported here; type instead'; return; }
  if (voiceRec) { try { voiceRec.stop(); } catch (e) {} return; }
  voiceRec = new SR(); voiceRec.lang = VOICE_LANGS[S.lang] || 'en-IN'; voiceRec.interimResults = true; voiceRec.continuous = false;
  voiceRec.onstart = () => { if (mic) mic.classList.add('recording'); if (inp) inp.placeholder = '🎙 Listening…'; };
  voiceRec.onresult = (e) => { const t = Array.from(e.results).map((r) => r[0].transcript).join(''); if (inp) { inp.value = t; inp.dispatchEvent(new Event('input')); } };
  voiceRec.onend = () => { voiceRec = null; if (mic) mic.classList.remove('recording'); if (inp && inp.value.trim()) { voiceMode = true; setTimeout(() => window.chatSend(), 100); } };
  voiceRec.onerror = (e) => { voiceRec = null; if (mic) mic.classList.remove('recording'); if (inp) inp.placeholder = e.error === 'not-allowed' ? '⚠️ Microphone permission denied' : '⚠️ Voice error, try again'; };
  try { voiceRec.start(); } catch (e) { voiceRec = null; }
};

function renderChat() {
  const ui = CHAT_UI[S.lang] || CHAT_UI.en;
  const root = $('view-chat');
  const hasKey = !!getChatApiKey();
  const gear = `<span onclick="chatToggleKey()" title="${hasKey ? 'API key set, click to change' : 'Set API key'}" style="position:absolute;top:14px;right:16px;cursor:pointer;font-size:16px;opacity:.5;user-select:none">${hasKey ? '🔑' : '⚙️'}</span>`;
  const noKey = `<div style="margin:auto;text-align:center;padding:24px 16px;color:var(--ink-soft);font-size:14px;line-height:1.8"><div style="font-size:32px;margin-bottom:12px">🔒</div><div style="font-weight:600;margin-bottom:8px">Chat not available</div><div>This feature needs an Anthropic API key.<br>Tap ⚙️ to enter one.</div></div>`;
  const empty = chatState.msgs.length ? '' : hasKey
    ? `<div class="chat-empty">${esc(ui.intro)}</div><div class="chat-suggestions">${ui.sugg.map((s) => `<button class="chat-suggestion" data-q="${esc(s)}" onclick="chatSend(this.dataset.q)">${esc(s)}</button>`).join('')}</div>` : noKey;
  const msgs = chatState.msgs.map((m) => `<div class="chat-bubble ${m.role === 'user' ? 'user' : 'bot'}">${esc(m.content)}` +
    (m.refs && m.refs.length ? `<div class="chat-sources">Verses searched: ${m.refs.map((k) => { const [kn, c, v] = k.split('.'); return `<a onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(k)}</a>`; }).join(', ')}</div>` : '') + '</div>').join('');
  const typing = chatState.loading ? '<div class="chat-typing"><span></span><span></span><span></span></div>' : '';
  const reset = chatState.msgs.length ? `<button class="chat-reset" onclick="chatReset()">${esc(ui.newConv)}</button>` : '';
  root.style.position = 'relative';
  root.innerHTML = `${gear}<div class="chat-msgs" id="chat-msgs">${empty}${msgs}${typing}</div>
    <div class="chat-input-wrap"><div style="flex:1;display:flex;flex-direction:column">${reset}
      <textarea id="chat-input" rows="2" placeholder="${esc(ui.placeholder)}" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();chatSend()}"
        oninput="voiceMode=false;document.getElementById('chat-send').disabled=!this.value.trim()||chatState.loading"></textarea></div>
      <button id="chat-mic" class="chat-mic" onclick="startVoice()" title="Voice input">🎙</button>
      <button id="chat-send" class="chat-send" disabled onclick="chatSend()">➤</button></div>`;
  const m = $('chat-msgs'); if (m) m.scrollTop = m.scrollHeight;
}
window.renderChat = renderChat; window.renderFocus = renderFocus; window.renderSearch = renderSearch; window.S = S;
window.chatState = chatState;
Object.defineProperty(window, 'voiceMode', { get: () => voiceMode, set: (v) => { voiceMode = v; } });

/* ---------- wiring ---------- */
$('lang-tabs').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-lang]'); if (b) setLang(b.dataset.lang); });
$('view-tabs').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-view]'); if (!b) return;
  const v = b.dataset.view;
  go(v === 'kandas' ? (S.kanda ? `#/${S.kanda}${S.canto ? '/' + S.canto : ''}` : '#/') : v === 'browse' ? '#/names' : v === 'focus' ? (S.name ? '#/name/' + encodeURIComponent(S.name) : '#/name') : '#/chat');
});
let qTimer = null;
$('q').addEventListener('input', (ev) => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => { S.q = ev.target.value; S.limit = 150; go(S.q.trim() ? '#/search/' + encodeURIComponent(S.q.trim()) : '#/'); }, 350);
});
window.addEventListener('hashchange', route);
setLang(S.lang);
route();

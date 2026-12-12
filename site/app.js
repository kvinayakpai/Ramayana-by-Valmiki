// Reader for data/*.json. Everything shown comes from the book; the code only arranges it.
const app = document.getElementById('app');
const cache = {};
const get = (p) => cache[p] || (cache[p] = fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEV = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
const ALL = [1,2,3,4,5,6,7];
const NAMES = {1:['Bālakāṇḍa','बालकाण्ड'],2:['Ayodhyākāṇḍa','अयोध्याकाण्ड'],3:['Araṇyakāṇḍa','अरण्यकाण्ड'],4:['Kiṣkindhākāṇḍa','किष्किन्धाकाण्ड'],5:['Sundarakāṇḍa','सुन्दरकाण्ड'],6:['Yuddhakāṇḍa','युद्धकाण्ड'],7:['Uttarakāṇḍa','उत्तरकाण्ड']};

const scriptBox = document.getElementById('script');
let script = localStorage.getItem('script') || 'sa';
scriptBox.value = script;
const applyScript = () => { for (const x of ['sa', 'kn', 'iast']) document.body.classList.toggle('script-' + x, x === script); };
applyScript();
scriptBox.addEventListener('change', () => { script = scriptBox.value; localStorage.setItem('script', script); applyScript(); route(); });
const NUM = { sa: (n) => DEV(n), kn: (n) => String(n).replace(/\d/g, (d) => '೦೧೨೩೪೫೬೭೮೯'[d]), iast: (n) => String(n) };
for (const k of ['sa', 'en']) {
  const box = document.getElementById('show-' + k);
  box.checked = localStorage.getItem('show-' + k) !== '0';
  const apply = () => { document.body.classList.toggle('hide-' + k, !box.checked); localStorage.setItem('show-' + k, box.checked ? '1' : '0'); };
  box.addEventListener('change', apply); apply();
}

async function home(index) {
  const have = Object.fromEntries(index.map((k) => [k.kanda, k]));
  app.innerHTML = '<h1>Kāṇḍas</h1><ul class="kandas">' + ALL.map((n) => {
    const k = have[n];
    const label = `<span class="sa">${NAMES[n][1]}</span> · ${NAMES[n][0]}`;
    return k ? `<li><a href="#/${n}">${label}<div class="meta">${k.cantos.length} cantos · ${k.verses} verses</div></a></li>`
             : `<li class="pending">${label}<div class="meta">being prepared</div></li>`;
  }).join('') + '</ul>';
}

async function kanda(index, n) {
  const k = index.find((x) => x.kanda === n);
  if (!k) { app.innerHTML = '<p class="pending">This kāṇḍa is being prepared.</p><p><a href="#/">All kāṇḍas</a></p>'; return; }
  app.innerHTML = `<p class="crumbs"><a href="#/">Kāṇḍas</a></p><h1><span class="sa">${k.name_sa}</span> · ${k.name_en}</h1>` +
    '<ul class="cantos">' + k.cantos.map((c) => `<li><a href="#/${n}/${c.canto}"><span class="sa">${esc(c.heading_sa)}</span> · ${esc(c.heading_en)}<div>${esc(c.title_en)}</div><div class="meta">${c.verses} verses</div></a></li>`).join('') + '</ul>';
}

function rangeKeyParts(key) { const last = key.split('.').pop(); const [a, b] = last.split('-').map(Number); return [a, b || a]; }

const base = (t) => t.normalize('NFD')[0].toUpperCase();

async function names(index, which) {
  const all = await get('data/names.json');
  const keys = Object.keys(all);
  if (!which) {
    const groups = {};
    for (const t of keys) (groups[base(t)] = groups[base(t)] || []).push(t);
    const letters = Object.keys(groups).sort();
    app.innerHTML = '<p class="crumbs"><a href="#/">Kāṇḍas</a></p><h1>Index of names</h1>' +
      '<p class="meta">Names as the book\'s English prints them, each with the verses where it appears. Spellings are kept exactly as printed, so one name can appear under more than one spelling.</p>' +
      '<p class="letters">' + letters.map((l) => `<a href="#/names" data-l="${l}">${l}</a>`).join(' ') + '</p>' +
      '<input id="name-filter" class="name-filter" placeholder="Find a name" aria-label="Find a name">' +
      letters.map((l) => `<h2 id="l-${l}">${l}</h2><ul class="names">` + groups[l].map((t) => `<li data-n="${esc(t.toLowerCase())}"><a href="#/names/${encodeURIComponent(t)}">${esc(t)}</a> <span class="meta">${all[t].length}</span></li>`).join('') + '</ul>').join('');
    for (const a of app.querySelectorAll('.letters a')) a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('l-' + a.dataset.l).scrollIntoView(); });
    const box = document.getElementById('name-filter');
    box.addEventListener('input', () => { const q = box.value.trim().toLowerCase(); for (const li of app.querySelectorAll('.names li')) li.hidden = !!q && !li.dataset.n.includes(q); });
    return;
  }
  const places = all[which];
  if (!places) { app.innerHTML = '<p>No such name in the index.</p><p><a href="#/names">Index of names</a></p>'; return; }
  const byCanto = new Map();
  for (const key of places) { const [kn, c, v] = key.split('.'); const id = kn + '.' + c; if (!byCanto.has(id)) byCanto.set(id, []); byCanto.get(id).push(v); }
  const kname = Object.fromEntries(index.map((k) => [String(k.kanda), k.name_en]));
  let html = `<p class="crumbs"><a href="#/">Kāṇḍas</a> › <a href="#/names">Index of names</a></p><h1>${esc(which)}</h1><p class="meta">${places.length} places</p><ul class="places">`;
  for (const [id, vs] of byCanto) {
    const [kn, c] = id.split('.');
    html += `<li><span>${kname[kn]} ${c}:</span> ` + vs.map((v) => `<a href="#/${kn}/${c}/${v.split('-')[0]}">${v.replace('-', '–')}</a>`).join(', ') + '</li>';
  }
  app.innerHTML = html + '</ul>';
  window.scrollTo(0, 0);
}

async function canto(index, n, c, at_v) {
  const k = index.find((x) => x.kanda === n);
  if (!k) return kanda(index, n);
  const f = `${n}-${k.slug}.json`;
  const [sa, en, cantos, notes, text] = await Promise.all(['sa', 'en', 'cantos', 'notes', script].map((d) => get(`data/${d}/${f}`)));
  const at = cantos.findIndex((x) => String(x.canto) === c);
  const info = cantos[at];
  if (!info) { app.innerHTML = '<p>No such canto.</p>'; return; }
  const pre = `${n}.${c}.`;
  const verses = Object.keys(sa).filter((x) => x.startsWith(pre)).map((x) => Number(x.slice(pre.length))).sort((a, b) => a - b);
  const blocks = Object.keys(en).filter((x) => x.startsWith(pre)).map((x) => ({ key: x, r: rangeKeyParts(x) })).sort((a, b) => a.r[0] - b.r[0]);
  let html = `<p class="crumbs"><a href="#/">Kāṇḍas</a> › <a href="#/${n}">${k.name_en}</a></p>`;
  html += `<div class="canto-head"><div class="heading-sa">${esc(info.heading_sa)}</div><div class="heading-en">${esc(info.heading_en)}</div><div class="title-en">${(info.title_en || []).map(esc).join(' ')}</div></div>`;
  // English blocks follow the last verse they cover; a block whose verses the book prints
  // without Sanskrit (for example 5.1.154) is shown before the next verse that has Sanskrit.
  const enHtml = (b) => {
    const label = b.r[0] === b.r[1] ? b.r[0] : `${b.r[0]}–${b.r[1]}`;
    return `<p class="verse-en"><span class="num">(${label})</span>${esc(en[b.key]).replace(/\n/g, '<br>')}</p>`;
  };
  let bi = 0;
  for (const v of verses) {
    while (bi < blocks.length && blocks[bi].r[1] < v) html += `<div class="block">${enHtml(blocks[bi++])}</div>`;
    html += `<div class="block" id="v${v}"><div class="verse-sa">${esc(text[pre + v]).replace(/(॥|\|\|)\s*$/, (m, bar) => `${bar} <span class="num">${NUM[script](v)}</span> ${bar}`)}</div>`;
    while (bi < blocks.length && blocks[bi].r[1] === v) html += enHtml(blocks[bi++]);
    html += '</div>';
  }
  while (bi < blocks.length) html += `<div class="block">${enHtml(blocks[bi++])}</div>`;
  html += `<div class="colophon"><div class="colophon-sa">${esc(info.colophon_sa || '')}</div><div>${(info.colophon_en || []).map(esc).join(' ')}</div></div>`;
  if (info.kanda_end_sa || info.kanda_end_en) html += `<div class="colophon"><div class="colophon-sa">${esc(info.kanda_end_sa || '').replace(/\n/g, '<br>')}</div><div>${esc(info.kanda_end_en || '').replace(/\n/g, '<br>')}</div></div>`;
  const ns = notes[`${n}.${c}`] || [];
  if (ns.length) html += '<div class="notes"><h2>Notes</h2>' + ns.map((x) => `<p>${esc(x.text)}</p>`).join('') + '</div>';
  const prev = cantos[at - 1], next = cantos[at + 1];
  html += `<div class="pager"><span>${prev ? `<a href="#/${n}/${prev.canto}">‹ ${esc(prev.heading_en)}</a>` : ''}</span><span>${next ? `<a href="#/${n}/${next.canto}">${esc(next.heading_en)} ›</a>` : ''}</span></div>`;
  app.innerHTML = html;
  const target = at_v && (document.getElementById('v' + at_v) || [...app.querySelectorAll('.block[id]')].filter((b) => Number(b.id.slice(1)) <= Number(at_v)).pop());
  if (target) { target.classList.add('target'); target.scrollIntoView(); } else window.scrollTo(0, 0);
}

async function route() {
  try {
    const index = await get('data/index.json');
    const [ns, c, v] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (ns === 'names') return names(index, c && decodeURIComponent(c));
    const n = Number(ns);
    if (!n) return home(index);
    if (!c) return kanda(index, n);
    return canto(index, n, c, v);
  } catch (e) { app.innerHTML = '<p>Could not load the text.</p>'; console.error(e); }
}
window.addEventListener('hashchange', route);
route();

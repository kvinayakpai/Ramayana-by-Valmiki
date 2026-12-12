// Reader for data/*.json. Everything shown comes from the book; the code only arranges it.
const app = document.getElementById('app');
const cache = {};
const get = (p) => cache[p] || (cache[p] = fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROMAN = (n) => { const m = [[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s=''; for (const [v,r] of m) while (n>=v) { s+=r; n-=v; } return s; };
const DEV = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
const ALL = [1,2,3,4,5,6,7];
const NAMES = {1:['Bālakāṇḍa','बालकाण्ड'],2:['Ayodhyākāṇḍa','अयोध्याकाण्ड'],3:['Araṇyakāṇḍa','अरण्यकाण्ड'],4:['Kiṣkindhākāṇḍa','किष्किन्धाकाण्ड'],5:['Sundarakāṇḍa','सुन्दरकाण्ड'],6:['Yuddhakāṇḍa','युद्धकाण्ड'],7:['Uttarakāṇḍa','उत्तरकाण्ड']};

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
    '<ul class="cantos">' + k.cantos.map((c) => `<li><a href="#/${n}/${c.canto}"><span class="sa">${esc(c.heading_sa)}</span> · Canto ${ROMAN(c.canto)}<div>${esc(c.title_en)}</div><div class="meta">${c.verses} verses</div></a></li>`).join('') + '</ul>';
}

function rangeKeyParts(key) { const last = key.split('.').pop(); const [a, b] = last.split('-').map(Number); return [a, b || a]; }

async function canto(index, n, c) {
  const k = index.find((x) => x.kanda === n);
  if (!k) return kanda(index, n);
  const f = `${n}-${k.slug}.json`;
  const [sa, en, cantos, notes] = await Promise.all(['sa', 'en', 'cantos', 'notes'].map((d) => get(`data/${d}/${f}`)));
  const info = cantos.find((x) => x.canto === c);
  if (!info) { app.innerHTML = '<p>No such canto.</p>'; return; }
  const pre = `${n}.${c}.`;
  const verses = Object.keys(sa).filter((x) => x.startsWith(pre)).map((x) => Number(x.slice(pre.length))).sort((a, b) => a - b);
  const blocks = Object.keys(en).filter((x) => x.startsWith(pre)).map((x) => ({ key: x, r: rangeKeyParts(x) })).sort((a, b) => a.r[0] - b.r[0]);
  let html = `<p class="crumbs"><a href="#/">Kāṇḍas</a> › <a href="#/${n}">${k.name_en}</a></p>`;
  html += `<div class="canto-head"><div class="heading-sa">${esc(info.heading_sa)}</div><div class="heading-en">${esc(info.heading_en)}</div><div class="title-en">${(info.title_en || []).map(esc).join(' ')}</div></div>`;
  let bi = 0;
  const done = new Set();
  for (const v of verses) {
    while (bi < blocks.length && blocks[bi].r[1] < v) bi++;
    const b = blocks[bi];
    html += `<div class="block" id="v${v}"><div class="verse-sa">${esc(sa[pre + v]).replace(/॥\s*$/, `॥ <span class="num">${DEV(v)}</span> ॥`)}</div>`;
    if (b && b.r[1] === v && !done.has(b.key)) {
      done.add(b.key);
      const label = b.r[0] === b.r[1] ? b.r[0] : `${b.r[0]}–${b.r[1]}`;
      html += `<p class="verse-en"><span class="num">(${label})</span>${esc(en[b.key]).replace(/\n/g, '<br>')}</p>`;
    }
    html += '</div>';
  }
  html += `<div class="colophon"><div class="colophon-sa">${esc(info.colophon_sa || '')}</div><div>${(info.colophon_en || []).map(esc).join(' ')}</div></div>`;
  const ns = notes[`${n}.${c}`] || [];
  if (ns.length) html += '<div class="notes"><h2>Notes</h2>' + ns.map((x) => `<p>${esc(x.text)}</p>`).join('') + '</div>';
  const prev = cantos.find((x) => x.canto === c - 1), next = cantos.find((x) => x.canto === c + 1);
  html += `<div class="pager"><span>${prev ? `<a href="#/${n}/${c - 1}">‹ Canto ${ROMAN(c - 1)}</a>` : ''}</span><span>${next ? `<a href="#/${n}/${c + 1}">Canto ${ROMAN(c + 1)} ›</a>` : ''}</span></div>`;
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

async function route() {
  try {
    const index = await get('data/index.json');
    const [n, c] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(Number);
    if (!n) return home(index);
    if (!c) return kanda(index, n);
    return canto(index, n, c);
  } catch (e) { app.innerHTML = '<p>Could not load the text.</p>'; console.error(e); }
}
window.addEventListener('hashchange', route);
route();

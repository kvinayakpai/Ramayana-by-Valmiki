"""Index of names: every word the book's English prints with a capital letter and treats as a name,
with the English blocks where it appears. Names are kept exactly as printed (Rāma and Rama stay
apart); nothing is merged, grouped or described.

A word is taken when the book never prints it in lower case and either it carries a diacritic
(Rāvaṇa) or it is capitalised in the middle of a sentence at least three times (Indra).
A short list of ordinary English words is left out (see SKIP)."""
import json, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORD = r"[A-Za-zĀāĪīŪūṚṛṜṝḶḷṂṃṀṁḤḥṄṅÑñṬṭḌḍṆṇŚśṢṣ]+"
DIA = set('āīūṛṝḷḹṃṁḥṅñṭḍṇśṣĀĪŪṚṜḶṂṀḤṄÑṬḌṆŚṢ')
SKIP = {'Ah', 'Oh', 'Alas', 'Holiness', 'Highness', 'Majesty', 'Empress', 'Emperors', 'Indian', 'September',
        'Arabian', 'Sanskrit', 'Brahmanical', 'Brahmic', 'Brahmanhood', 'Indrahood'}
SPLIT = r'(?<=[.!?:;“‘—(])\s*'

def blocks():
    for n in sorted(os.listdir(os.path.join(ROOT, 'data', 'en'))):
        for k, v in json.load(open(os.path.join(ROOT, 'data', 'en', n), encoding='utf-8')).items():
            yield k, v

cap, mid, low = collections.Counter(), collections.Counter(), set()
for k, v in blocks():
    for sent in re.split(SPLIT, v):
        for i, t in enumerate(re.findall(WORD, sent)):
            if t[0].isupper():
                cap[t] += 1
                if i: mid[t] += 1
            else:
                low.add(t.lower())
names = {t for t in cap if len(t) > 1 and t not in SKIP and t.lower() not in low and (set(t) & DIA or mid[t] >= 3)}
where = collections.defaultdict(list)
for k, v in blocks():
    for t in sorted(set(re.findall(WORD, v)) & names):
        where[t].append(k)
out = dict(sorted(where.items(), key=lambda kv: kv[0].lower()))
path = os.path.join(ROOT, 'data', 'names.json')
with open(path, 'w', encoding='utf-8') as f:
    f.write('{\n' + ',\n'.join('%s: %s' % (json.dumps(k, ensure_ascii=False), json.dumps(v)) for k, v in out.items()) + '\n}\n')
print(len(out), 'names,', sum(len(v) for v in out.values()), 'places,', os.path.getsize(path) // 1024, 'KB')

"""Merge one canto's draft translation into data/tr/<lang>/<kanda file>.json and check it.

Input: a JSON file {"key": "translation", ...} for one language and one canto, keyed exactly like data/en
(plus "<k>.<c>.title", "<k>.<c>.colophon" and "<k>.<c>.noteN" for each of the book's footnotes, data/notes).
Every English block of the canto must be there, nothing else, and the text must be in the language's own script
and digits only (tools/check_language.py): no Latin letters or digits, no other script.
A file holding only the canto's footnotes ("<k>.<c>.noteN") adds those to a canto merged earlier.
Usage: python3 merge_translation.py LANG KANDA CANTO INPUT.json      (LANG is sa, hi or kn)"""
import json, os, re, sys
lang, kanda, canto, src = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
idx = json.load(open(os.path.join(root, 'data/index.json')))
slug = next(k['slug'] for k in idx if k['kanda'] == kanda)
fn = '%d-%s.json' % (kanda, slug)
en = json.load(open(os.path.join(root, 'data/en', fn)))
pre = '%d.%s.' % (kanda, canto)
notes = json.load(open(os.path.join(root, 'data/notes', fn))).get('%d.%s' % (kanda, canto), [])
note_keys = {pre + 'note%d' % (i + 1) for i in range(len(notes))}
want = {k for k in en if k.startswith(pre) and k[len(pre):][:1].isdigit()} | {pre + 'title', pre + 'colophon'} | note_keys
new = json.load(open(src))
got = set(new)
if note_keys and got == note_keys: want = note_keys          # footnotes only, for a canto merged before notes were translated
problems = []
if got - want: problems.append('keys not in the book: %s' % sorted(got - want))
if want - got: problems.append('missing keys: %s' % sorted(want - got, key=lambda k: [int(x) if x.isdigit() else x for x in re.split(r'[.-]', k)]))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check_language import foreign
script = {'sa': r'[ऀ-ॿ]', 'hi': r'[ऀ-ॿ]', 'kn': r'[ಀ-೿]'}[lang]
for k, v in new.items():
    if not isinstance(v, str) or not v.strip(): problems.append('%s is empty' % k); continue
    bad = foreign(v, lang)
    if bad: problems.append('%s has text in another language or script: %s' % (k, bad[:30]))
    if not re.search(script, v): problems.append('%s is not in the %s script' % (k, lang))
if problems:
    print('NOT merged:'); print('\n'.join(problems)); sys.exit(1)
out_dir = os.path.join(root, 'data/tr', lang); os.makedirs(out_dir, exist_ok=True)
path = os.path.join(out_dir, fn)
cur = json.load(open(path)) if os.path.exists(path) else {}
cur = {k: v for k, v in cur.items() if not (k in want or (want != note_keys and k.startswith(pre)))}
cur.update({k: v.strip() for k, v in new.items()})
def order(k):
    parts = k.split('.')
    c = parts[1]; cn = int(re.match(r'\d+', c).group()); suf = c[len(str(cn)):]
    last = parts[2]
    v = int(last.split('-')[0]) if last[0].isdigit() else (-1 if last == 'title' else 10**6)
    return (cn, suf, v)
json.dump(dict(sorted(cur.items(), key=lambda kv: order(kv[0]))), open(path, 'w'), ensure_ascii=False, indent=0)
print('merged %s %s%s: %d entries; file now %d' % (lang, pre, '', len(new), len(cur)))

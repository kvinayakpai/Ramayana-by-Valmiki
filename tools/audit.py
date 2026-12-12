"""Audit passes over the site's data (playbook step 6): content gaps, leaks between verses,
stray characters and duplicates. It only reports; nothing is changed.

Usage: python3 tools/audit.py [OUT.json]
"""
import json, os, re, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUGS = ['1-bala', '2-ayodhya', '3-aranya', '4-kishkindha', '5-sundara', '6-yuddha', '7-uttara']
DEV_DIG = '०१२३४५६७८९'

def load(kind, slug):
    return json.load(open(os.path.join(ROOT, 'data', kind, slug + '.json'), encoding='utf-8'))

def num(s):
    return int(''.join(str(DEV_DIG.index(c)) if c in DEV_DIG else c for c in s))

def span(key):
    a = key.split('.')[-1]
    m = re.match(r'(\d+)(?:-(\d+))?([a-z]?)$', a)
    if not m: return None
    lo = int(m.group(1)); hi = int(m.group(2) or lo)
    return lo, hi

found = collections.defaultdict(list)
def flag(kind, key, msg): found[kind].append({'key': key, 'what': msg})

chars = {'sa': collections.Counter(), 'en': collections.Counter(), 'note': collections.Counter()}
where_char = collections.defaultdict(list)

for slug in SLUGS:
    sa, en, notes, cantos = load('sa', slug), load('en', slug), load('notes', slug), load('cantos', slug)
    # gaps
    for k, v in list(sa.items()) + list(en.items()):
        if not v or not v.strip(): flag('gap', k, 'empty text')
    for c in cantos:
        ck = '%d.%s' % (c['kanda'], c['canto'])
        for f in ('title_en', 'colophon_sa', 'colophon_en', 'heading_sa'):
            if not c.get(f): flag('gap', ck, 'no ' + f)
    for k, lst in notes.items():
        for x in lst:
            if not x.get('text', '').strip(): flag('gap', k, 'empty note on p.%s' % x.get('page'))
    # leaks: verse numbers inside Sanskrit text, scripts mixed
    for k, v in sa.items():
        nums = [num(m) for m in re.findall(r'॥\s*([०-९]+)\s*॥?', v)]
        sp = span(k)
        if len(nums) > 1: flag('leak', k, 'Sanskrit holds verse numbers %s' % nums)
        elif nums and sp and not (sp[0] <= nums[0] <= sp[1]): flag('leak', k, 'Sanskrit holds verse number %d' % nums[0])
        if re.search('[A-Za-z]', v): flag('leak', k, 'Latin letters in Sanskrit: %s' % ''.join(re.findall('[A-Za-z]+', v))[:40])
        if v.count('॥') > 2: flag('leak', k, '%d double daṇḍas in one verse' % v.count('॥'))
    keys = list(en.keys())
    for i, k in enumerate(keys):
        v = en[k]
        if re.search(r'(^|\n)\s*\(?\d+(-\d+)?\)?\s*$', v, re.M): flag('leak', k, 'a bare number on its own line in the English')
        if re.search(r'[।॥]', v): flag('leak', k, 'daṇḍa inside the English')
        if i + 1 < len(keys) and keys[i + 1].rsplit('.', 1)[0] == k.rsplit('.', 1)[0]:
            nxt = en[keys[i + 1]].lstrip('“‘ "\'(')
            if nxt[:1].islower() and not re.search(r'[.!?:;”’)—*]\s*$', v.rstrip()):
                flag('leak', k, 'ends mid-sentence and %s starts in lower case' % keys[i + 1])
    # stray characters
    for k, v in sa.items():
        for ch in v: chars['sa'][ch] += 1; where_char[('sa', ch)].append(k)
    for k, v in en.items():
        for ch in v: chars['en'][ch] += 1; where_char[('en', ch)].append(k)
    for k, lst in notes.items():
        for x in lst:
            for ch in x.get('text', ''): chars['note'][ch] += 1; where_char[('note', ch)].append('%s p.%s' % (k, x.get('page')))
    # duplicates
    seen = {}
    for k, v in sa.items():
        t = re.sub(r'\s+', ' ', re.sub(r'॥.*', '', v)).strip()
        if len(t) > 30 and t in seen and seen[t].rsplit('.', 1)[0] == k.rsplit('.', 1)[0]:
            flag('duplicate', k, 'same Sanskrit as %s' % seen[t])
        seen.setdefault(t, k)
    prev = None
    for k, v in en.items():
        t = re.sub(r'\s+', ' ', v).strip()
        if prev and t == prev[1] and len(t) > 30: flag('duplicate', k, 'same English as %s' % prev[0])
        prev = (k, t)
        for m in re.finditer(r'\b(\w+(?:\s+\w+){3,})\s+\1\b', t):
            flag('duplicate', k, 'repeated words: "%s"' % m.group(1)[:60])
    for k, lst in notes.items():
        texts = [x.get('text', '').strip() for x in lst]
        for i, t in enumerate(texts):
            if t and t in texts[:i]: flag('duplicate', k, 'same note twice (p.%s)' % lst[i].get('page'))

RARE = 3
for kind, cnt in chars.items():
    for ch, n in cnt.items():
        if n <= RARE and not ch.isspace():
            flag('stray', ', '.join(sorted(set(where_char[(kind, ch)]))[:5]), '%s text: %r (U+%04X) appears %d time(s)' % (kind, ch, ord(ch), n))

for kind in ('gap', 'leak', 'stray', 'duplicate'):
    print('%-10s %d' % (kind, len(found[kind])))
if len(sys.argv) > 1:
    json.dump(found, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)

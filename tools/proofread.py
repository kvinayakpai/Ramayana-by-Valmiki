"""Line-by-line check of the site's text against the book's own text layer.

Every printed line of every page (except the running head and page number at the top) is
decoded the same way the parser decodes it, reduced to its letters, and looked for in the
site's data for that kanda (verses, headings, titles, colophons, footnotes). A line that
cannot be found is listed with its page, so it can be checked against the page image.

Usage: python3 tools/proofread.py DUMP_DIR OUT.json
"""
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
from decode_sanskrit import decode
from clean_english import clean
from parse_book import kind, unbold, merge_lone_marks, merge_inline_sa, SA_TEXT_FIX

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KANDAS = [(1, 'bala', 59, 282), (2, 'ayodhya', 283, 714), (3, 'aranya', 715, 928), (4, 'kishkindha', 929, 1168),
          (5, 'sundara', 1169, 1459), (6, 'yuddha', 1460, 2011), (7, 'uttara', 2012, 2303)]

def letters_sa(t): return ''.join(c for c in t if 'ऀ' <= c <= 'ॿ' and c not in '।॥०१२३४५६७८९')
def letters_en(t): return ''.join(c for c in t if c.isalpha()).lower()

def walk(x):
    if isinstance(x, str): yield x
    elif isinstance(x, list):
        for y in x: yield from walk(y)
    elif isinstance(x, dict):
        for y in x.values(): yield from walk(y)

def hay(n, slug):
    d = lambda sub: json.load(open(os.path.join(ROOT, 'data', sub, '%d-%s.json' % (n, slug)), encoding='utf-8'))
    texts = list(walk(d('sa'))) + list(walk(d('en'))) + list(walk(d('cantos'))) + list(walk(d('notes')))
    joined = '\n'.join(texts)
    return letters_sa(joined), letters_en(joined)

def main(dump, out):
    report = dict(pages=0, lines=0, checked=0, found=0, fixed_by_hand=[], missing=[], skipped=collections.Counter())
    for n, slug, a, b in KANDAS:
        hs, he = hay(n, slug)
        for p in range(a, b + 1):
            page = merge_inline_sa(merge_lone_marks(json.load(open(os.path.join(dump, "p%04d.json" % p), encoding="utf-8"))))
            report['pages'] += 1
            for l in page['lines']:
                if l['y'] > 650: continue
                report['lines'] += 1
                k = kind(l)
                if l['fam'] == 'sa':
                    t = decode(l['text']); key = letters_sa(t); found = key in hs
                elif l['fam'] == 'en':
                    t = clean(unbold(l['text'])); key = letters_en(t); found = key in he
                else:
                    report['skipped'][l['fam'] + ':' + l['text'][:20]] += 1; continue
                if len(key) < 3:
                    continue
                report['checked'] += 1
                if not found and l['fam'] == 'sa':
                    fix = next(((k, a, b) for k, (a, b) in SA_TEXT_FIX.items() if a in t), None)
                    if fix and letters_sa(t.replace(fix[1], fix[2])) in hs:
                        report['fixed_by_hand'].append(dict(page=p, key=fix[0], text=t)); continue
                if found: report['found'] += 1
                else: report['missing'].append(dict(page=p, kanda=n, kind=k, text=t))
    report['skipped'] = report['skipped'].most_common()
    json.dump(report, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(report['pages'], 'pages,', report['lines'], 'lines,', report['checked'], 'checked,', report['found'], 'found,',
          len(report['fixed_by_hand']), 'fixed by hand (OVERRIDES.md),', len(report['missing']), 'not found')
    print('pages with lines not found:', sorted({m['page'] for m in report['missing']}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

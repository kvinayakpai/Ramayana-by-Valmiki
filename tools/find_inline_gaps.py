"""Where a Sanskrit word sits inside a line of the English translation, find from the PDF's own letter positions
how many English letters of that line come before it. Writes tools/inline_gaps.json, read by parse_book.merge_inline_sa.
Usage: python3 find_inline_gaps.py BOOK.pdf DUMP_DIR"""
import json, os, sys
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar
sys.path.insert(0, os.path.dirname(__file__))
from parse_book import kind

def walk(o):
    if isinstance(o, LTChar): yield o
    elif hasattr(o, '__iter__'):
        for c in o: yield from walk(c)

src, dump = sys.argv[1], sys.argv[2]
pages = []
for p in range(59, 2304):
    pg = json.load(open(os.path.join(dump, 'p%04d.json' % p)))
    ens = [l for l in pg['lines'] if kind(l) == 'en_text' and l['col'] in (0, 1)]
    fr = [(f, min((e for e in ens if e['col'] == f['col'] and abs(e['y'] - f['y']) <= 5), key=lambda e: abs(e['y'] - f['y']), default=None))
          for f in pg['lines'] if f['fam'] == 'sa' and kind(f) == 'sa_note']
    fr = [(f, e) for f, e in fr if e]
    if fr: pages.append((p, fr))
out = {}
for p, fr in pages:
    page = next(extract_pages(src, page_numbers=[p - 1], laparams=None))
    chars = [c for c in walk(page) if 'Nalanda' in c.fontname and c.get_text().strip()]
    for f, e in fr:
        row = [c for c in chars if abs(c.y0 - e['y']) <= 4 and e['x0'] - 1 <= c.x0 <= e['x1'] + 1]
        dd = []
        for c in sorted(row, key=lambda c: c.x0):
            if dd and c.get_text() == dd[-1].get_text() and abs(c.x0 - dd[-1].x0) < 1.6: continue
            dd.append(c)
        n = sum(1 for c in dd if c.x0 < f['x0'])
        out['%d:%.1f:%.1f' % (p, f['y'], f['x0'])] = n
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'inline_gaps.json'), 'w'), indent=0, sort_keys=True)
print(len(out), 'inline Sanskrit words on', len(pages), 'pages')

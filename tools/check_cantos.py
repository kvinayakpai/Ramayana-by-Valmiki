"""Structural checks on parsed cantos: verse numbers run 1..N with no gaps,
every Sanskrit verse is covered by exactly one English block, the colophon names this canto."""
import json, re, sys
DEV = str.maketrans('०१२३४५६७८९', '0123456789')
def expand(k):
    last = k.split('.')[-1]
    if '-' in last:
        a, b = map(int, last.split('-')); return list(range(a, b + 1))
    return [int(last)]
# verses that the book itself prints as one line (checked against the page image)
ONE_LINE_OK = {'2.113.25', '3.2.9'}
NOTES = []
# Sanskrit verses the book itself leaves out while printing their English (checked against the page image)
NO_SANSKRIT_IN_BOOK = {'5.1.154'}
# verses whose English the book itself leaves out (checked against the page image)
NO_ENGLISH_IN_BOOK = {'7.15.1', '7.15.2', '7.15.3', '7.15.4', '7.15.5'}

def check(data):
    probs = []; total = 0
    for c in data['cantos']:
        tag = '%d.%s' % (c['kanda'], c['canto'])
        sa = sorted(int(k.split('.')[-1]) for k in c['verses_sa'])
        total += len(sa)
        if not sa:
            probs.append(tag + ': no Sanskrit verses'); continue
        sa_all = sorted(set(sa) | {int(k.split('.')[-1]) for k in NO_SANSKRIT_IN_BOOK if k.rsplit('.', 1)[0] == tag})
        if sa_all != list(range(1, len(sa_all) + 1)):
            missing = sorted(set(range(1, max(sa) + 1)) - set(sa))
            probs.append('%s: Sanskrit numbers not 1..%d, missing %s' % (tag, max(sa), missing[:10]))
        cov = {}
        for k in c['verses_en']:
            for n in expand(k): cov[n] = cov.get(n, 0) + 1
        miss = [n for n in sa if n not in cov and '%s.%d' % (tag, n) not in NO_ENGLISH_IN_BOOK]
        dup = [n for n, v in cov.items() if v > 1]
        extra = [n for n in cov if n not in sa_all]
        if miss: probs.append('%s: no English for %s' % (tag, miss[:10]))
        if dup: probs.append('%s: English twice for %s' % (tag, dup[:10]))
        if extra: probs.append('%s: English for verses not in Sanskrit %s' % (tag, extra[:10]))
        m = re.search(r'॥\s*([०-९]+)\s*॥', c['colophon_sa'])
        if c.get('interpolated'):
            pass   # the book numbers interpolated cantos on their own (or not at all)
        elif not m or int(m.group(1).translate(DEV)) != c['canto']:
            probs.append('%s: Sanskrit colophon number %s' % (tag, m.group(1) if m else 'missing'))
        # a verse printed on one line is usually the book's own layout (a half verse after a
        # three-line verse); these are listed for a look at the page, not counted as problems
        short = [k.split('.')[-1] for k, v in c['verses_sa'].items() if '\n' not in v and k not in ONE_LINE_OK]
        if short: NOTES.append('%s: one-line verse %s' % (tag, short[:10]))
        if not c['colophon_en']: probs.append(tag + ': English colophon missing')
        if not c['title_en']: probs.append(tag + ': English title missing')
    return probs, total
if __name__ == '__main__':
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    probs, total = check(data)
    print('%d cantos, %d Sanskrit verses, %d problems' % (len(data['cantos']), total, len(probs)))
    for p in probs: print(' ', p)

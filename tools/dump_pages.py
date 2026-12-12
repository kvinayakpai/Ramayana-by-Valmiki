# Dump every text line of the PDF with column, position, font and size, one JSON file per page.
import sys, json, collections, os
from multiprocessing import Pool
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar
SRC, OUT = sys.argv[1], sys.argv[2]
def walk(o):
    if isinstance(o, LTChar): yield o
    elif hasattr(o, '__iter__'):
        for c in o: yield from walk(c)
def fam(f):
    f = f.split('+')[-1]
    if f.startswith('Chanakya'): return 'sa'
    if f.startswith('Nalanda'): return 'en'
    return 'other:' + f
def order(cs, fm):
    if fm != 'sa':
        return sorted(cs, key=lambda c: (c.x0, c.idx))
    cs = sorted(cs, key=lambda c: c.idx)
    segs = []
    for c in cs:
        p = segs[-1][-1] if segs else None
        if p is not None and (c.x0 < p.x0 - 0.6*c.size or c.x0 - p.x1 > 0.5*c.size):
            segs.append([c])
        elif segs: segs[-1].append(c)
        else: segs.append([c])
    segs.sort(key=lambda sg: min(c.x0 for c in sg))
    return [c for sg in segs for c in sg]
def mkline(cs, fm, col, y):
    cs = order(cs, fm)
    txt = ''; prev = None
    for c in cs:
        if prev is not None and c.x0 - prev.x1 > (0.22 if fm != 'sa' else 0.35)*c.size and not txt.endswith(' ') and c.get_text() != ' ':
            txt += ' '
        txt += c.get_text(); prev = c
    fonts = collections.Counter(c.fontname.split('+')[-1] for c in cs)
    sizes = collections.Counter(round(c.size, 1) for c in cs)
    return dict(col=col, fam=fm, y=round(y, 1), x0=round(min(c.x0 for c in cs), 1), x1=round(max(c.x1 for c in cs), 1),
                font=fonts.most_common(1)[0][0], size=sizes.most_common(1)[0][0], text=txt)
def do(rng):
    a, b = rng
    for pno, page in zip(range(a, b+1), extract_pages(SRC, page_numbers=list(range(a-1, b)), laparams=None)):
        mid = page.width/2
        chars = list(walk(page))
        for i, c in enumerate(chars): c.idx = i
        dd = []
        for c in chars:
            if dd and c.get_text() == dd[-1].get_text() and abs(c.x0 - dd[-1].x0) < 1.6 and abs(c.y0 - dd[-1].y0) < 1.0:
                continue  # fake-bold overprint
            dd.append(c)
        byfam = collections.defaultdict(list)
        for c in dd: byfam[fam(c.fontname)].append(c)
        lines = []
        for fm, cs in byfam.items():
            cs.sort(key=lambda c: -c.y0)
            rows = []
            for c in cs:
                if rows and abs(rows[-1][0] - c.y0) <= 4.0:
                    rows[-1][1].append(c)
                else:
                    rows.append([c.y0, [c]])
            for y0, rc in rows:
                ys = collections.Counter(round(c.y0, 1) for c in rc if c.get_text().strip())
                y = ys.most_common(1)[0][0] if ys else y0
                xs = sorted(rc, key=lambda c: c.x0)
                split = None
                for p, q in zip(xs, xs[1:]):
                    if q.x0 - p.x1 > 9 and p.x1 < mid + 12 and q.x0 > mid - 12:
                        split = q.x0; break
                left = [c for c in rc if c.x1 <= mid + 12]
                right = [c for c in rc if c.x0 >= mid - 12]
                if fm == 'en' and max(c.size for c in rc) < 10.5:
                    # footnote rows: keep pieces apart where a Sanskrit quotation sits in a gap
                    xs2 = sorted(rc, key=lambda c: c.x0); piece = [xs2[0]]; pieces = []
                    for p_, q_ in zip(xs2, xs2[1:]):
                        if q_.x0 - max(c.x1 for c in piece) > 12: pieces.append(piece); piece = [q_]
                        else: piece.append(q_)
                    pieces.append(piece)
                    if len(pieces) > 1:
                        for pc in pieces:
                            lines.append(mkline(pc, fm, 0 if max(c.x1 for c in pc) <= mid + 12 else (1 if min(c.x0 for c in pc) >= mid - 12 else 2), y))
                        continue
                if split is not None:
                    L = [c for c in rc if c.x0 < split]; R = [c for c in rc if c.x0 >= split]
                    lines.append(mkline(L, fm, 0, y)); lines.append(mkline(R, fm, 1, y))
                elif len(left) == len(rc):
                    lines.append(mkline(rc, fm, 0, y))
                elif len(right) == len(rc):
                    lines.append(mkline(rc, fm, 1, y))
                else:
                    lines.append(mkline(rc, fm, 2, y))
        lines.sort(key=lambda l: (-l['y'], l['col']))
        with open(os.path.join(OUT, 'p%04d.json' % pno), 'w', encoding='utf-8') as f:
            json.dump(dict(page=pno, width=page.width, lines=lines), f, ensure_ascii=False)
if __name__ == '__main__':
    a, b, n = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    step = 10
    rngs = [(s, min(s+step-1, b)) for s in range(a, b+1, step)]
    with Pool(n) as p: p.map(do, rngs)

"""Turn the per-page line dump into cantos: Sanskrit verses, the book's English, headings, colophons, footnotes.

Usage: python3 parse_book.py DUMP_DIR FIRST_PAGE LAST_PAGE KANDA_NO OUT.json
The dump comes from tools/dump_pages.py (one JSON per PDF page).
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from decode_sanskrit import decode
from clean_english import clean

DEV = str.maketrans('०१२३४५६७८९', '0123456789')
# a verse ends "॥३०॥"; the book sometimes drops one of the two bars ("॥३०", "विना ९॥") or doubles the last ("॥३१॥ ॥")
SA_NUM = re.compile(r"(?:॥\s*([०-९]+)\s*(?:॥\s*)*|(?<=\s)([०-९]+)\s*॥\s*)$")
# Sanskrit verse numbers the book prints twice on a page; the second print is the next verse: see OVERRIDES.md
SA_FIX = {(1516, 63): 64, (1700, 25): 26, (2076, 22): 23}
EN_NUM = re.compile(r"(?:\(|(?<=\s))(\d+|[\dlIO]*\d[\dlIO]*|I)\s*(?:[-–—ñó]\s*(\d+))?\s*\)\s*[.,”’•*†]*\s*$")
LOOKALIKE = str.maketrans('lIO', '110')     # the book sometimes sets (l00) or (I) for (100), (1)
# Verse numbers the book misprints in the English, by (page, printed number): see OVERRIDES.md
# keyed by (page, printed number, which print of that number on the page); the value may be a range
EN_FIX = {(1422, '99', 1): '69', (1883, '35', 2): '36', (1572, '8', 1): '7-8'}

def merge_lone_marks(page):
    """A lone ṛ-sign set a little below a Sanskrit line is the second half of a long ṝ in that line
    (भर्तॄन् p.591, भ्रातॄणां p.1342 and p.1407, भ्रातॄन् p.1742 and p.2284): join it to the ṛ-sign nearest it."""
    lines = page['lines']
    lone = [l for l in lines if l['fam'] == 'sa' and l['text'].strip() == 'Î']
    for m in lone:
        x = m['x0']
        near = [l for l in lines if l is not m and l['fam'] == 'sa' and 'Î' in l['text'] and 0 < l['y'] - m['y'] <= 8
                and l['x0'] - 2 <= x <= l['x1'] + 2]
        if not near: continue
        l = min(near, key=lambda l: l['y'] - m['y'])
        t = l['text']; want = (x - l['x0']) / max(1.0, l['x1'] - l['x0']) * len(t)
        i = min((i for i, c in enumerate(t) if c == 'Î'), key=lambda i: abs(i - want))
        l['text'] = t[:i + 1] + 'Î' + t[i + 1:]
        lines.remove(m)
    return page

INLINE_GAPS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'inline_gaps.json')))

def merge_inline_sa(page):
    """A Sanskrit word printed inside a line of the English translation (वार्ता on p.650, “अप्” on p.197) is a
    separate run of the Sanskrit font on the same row: put it back into that English line where the page has its gap."""
    lines = page['lines']
    ens = [l for l in lines if kind(l) == 'en_text' and l['col'] in (0, 1)]
    frags = [l for l in lines if l['fam'] == 'sa' and kind(l) == 'sa_note']
    put = {}
    for f in frags:
        mates = [e for e in ens if e['col'] == f['col'] and abs(e['y'] - f['y']) <= 5]
        if not mates: continue
        e = min(mates, key=lambda e: abs(e['y'] - f['y']))
        put.setdefault(id(e), (e, []))[1].append(f)
        lines.remove(f)
    for e, fs in put.values():
        t = e['text']; ins = []
        for f in fs:
            w = re.sub(r'\s+', ' ', decode(f['text'])).strip()
            at = INLINE_GAPS.get('%d:%.1f:%.1f' % (page['page'], f['y'], f['x0']))
            if at is not None:            # letters of the English line printed before the word (tools/find_inline_gaps.py)
                i = 0; seen = 0
                while i < len(t) and seen < at:
                    if not t[i].isspace(): seen += 1
                    i += 1
            elif f['x0'] <= e['x0'] + 1: i = 0
            elif f['x0'] >= e['x1'] - 1: i = len(t)
            else:
                want = (f['x0'] - e['x0']) / max(1.0, e['x1'] - e['x0']) * len(t)
                gaps = [m.start() + 1 for m in re.finditer(r' {2,}', t)] or [m.start() for m in re.finditer(' ', t)] or [len(t)]
                i = min(gaps, key=lambda g: abs(g - want))
            ins.append((i, w))
        for i, w in sorted(ins, reverse=True):
            t = t[:i].rstrip() + ' ' + w + ' ' + t[i:].lstrip()
        e['text'] = re.sub(r'\(\s+', '(', re.sub(r'\s+(?=[,;.)])', '', t))   # the word sits closed up to its punctuation
    return page

# Single misreadings of the text layer, fixed by hand against the page: see OVERRIDES.md
SA_TEXT_FIX = {
    '1.5.8': ('मुक्तपुष्पावकीेर्णेन', 'मुक्तपुष्पावकीर्णेन'),          # p.81
    '1.46.colophon': ('षट्चत्वारिशंः', 'षट्चत्वारिंशः'),               # p.201
    '1.28.6': ('महानाभौदुन्दुनाभ', 'महानाभौ दुन्दुनाभ'),               # p.149: the print sets a word space the text layer lacks
    '2.2.27': ('तान्शृणु', 'तान् शृणु'),                               # p.291: the print sets a word space the text layer lacks
    '2.4.44': ('राज्यफलानिच', 'राज्यफलानि च'),                       # p.303: the print sets a word space the text layer lacks
    '2.20.18': ('कृसरंतथा', 'कृसरं तथा'),   # p.368 word space
    '2.91.66': ('मलिनोऽपिवा', 'मलिनोऽपि वा'),   # p.619 word space
    '5.1.159': ('मारुतेःपुरः', 'मारुतेः पुरः'),   # p.1206 word space
    '5.2.41': ('कथंभवेत्', 'कथं भवेत्'),   # p.1214 word space
    '5.12.9': ('जाम्बवानंगदश्चसः', 'जाम्बवानंगदश्च सः'),   # p.1251 word space
    '5.17.12': ('तिर्यङ्नासाअनासिकाः', 'तिर्यङ्नासा अनासिकाः'),   # p.1271 word space
    '5.30.13': ('सीताब्रवीद्वचः', 'सीताब्रवीद् वचः'),   # p.1311 word space
    '5.51.37': ('सुतान्हितान्', 'सुतान् हितान्'),   # p.1392 word space
    '5.65.16': ('मार्गितामया', 'मार्गिता मया'),   # p.1450 word space
    '6.22.66': ('शिखराणिच।', 'शिखराणि च।'),   # p.1537 word space
    '6.34.11': ('यद्भवेत्।', 'यद् भवेत्।'),   # p.1580 word space
    '6.35.24': ('घोरान्बहुविधान्बहून्', 'घोरान् बहुविधान् बहून्'),   # p.1584 word space
    '6.50.38': ('प्रत्यभिनन्द्यच', 'प्रत्यभिनन्द्य च'),   # p.1642 word space
    '6.66.21': ('महत्सुच।', 'महत्सु च।'),   # p.1720 word space
    '7.18.10': ('मेबलम्।', 'मे बलम्।'),   # p.2070 word space
    '7.25.48': ('वृणोतिच', 'वृणोति च'),   # p.2097 word space
    '7.76.45': ('स्म सप्रजाः', 'स्म स प्रजाः'),   # p.2237 word space
    '7.80.16': ('बलाद्बली।', 'बलाद् बली।'),   # p.2244 word space
    '7.88.20': ('निशम्यच।', 'निशम्य च।'),   # p.2259 word space
    '2.52.11': ('बध्वा चधन्विनौ', 'बध्वा च धन्विनौ'),   # p.482 word space
    '2.85.13': ('ते र्कीतिर्लोकाननु', 'ते कीर्तिर्लोकाननु'),            # p.598: the text layer puts the reph before the long i of कीर्ति
    '2.32.22': ('सर्वाल्लँक्ष्मणार्चय', 'सर्वाँल्लक्ष्मणार्चय'),          # p.415: the print sets the anunasika sign over ल्ल; the text layer puts it after
    '3.5.33': ('सर्वाल्लोँकान्', 'सर्वाँल्लोकान्'),                        # p.726: as p.415
    '3.7.11': ('सर्वाल्लोँकाञ्जितानाह', 'सर्वाँल्लोकाञ्जितानाह'),          # p.730: as p.415
    '4.12.41': ('श्रीमाल्लँतया', 'श्रीमाँल्लतया'),                        # p.979: as p.415
    '6.117.23': ('त्रील्लोँकान्', 'त्रीँल्लोकान्'),                        # p.1963: as p.415
    '6.126.48': ('सर्वाल्लोँकान्', 'सर्वाँल्लोकान्'),                      # p.1994: as p.415
    # Anusvara after the i-sign: the text layer has the i-sign glyph followed by the anusvara
    # glyph, which the decoder placed before the consonant (zoom-checked; book-wide search, 7 cases).
    '3.55.23': ('बुंद्धि', 'बुद्धिं'),  # p.866
    '4.2.18': ('नह्यबुंद्धि', 'नह्यबुद्धिं'),  # p.941
    '4.2.28': ('बुंद्धि', 'बुद्धिं'),  # p.942
    '4.24.27': ('शरचापपांणि', 'शरचापपाणिं'),  # p.1019
    '7.15.26': ('ऋंद्धि', 'ऋद्धिं'),  # p.2060
    '7.18.26': ('पंक्षिस्तवास्मि', 'पक्षिंस्तवास्मि'),  # p.2071
    '7.26.21': ('सिंद्धि', 'सिद्धिं'),  # p.2099
    '3.73.40': ('ह्रदः॥॥', 'ह्रदः॥'),  # p.922: the text layer sets the verse number inside the double danda (॥॥४०)
    '6.49.9': ('तं विना ॥', 'तं विना॥'),                              # p.1636: the print drops the first double danda ('विना ९॥'); verse end made standard
    '6.70.17': ('देवान्तकोबली', 'देवान्तको बली'),                        # p.1753: the page prints a word space the text layer lacks
    '6.101.36': ('महद्भवेत्', 'महद् भवेत्'),                           # p.1899: the page prints a word space the text layer lacks
    '2.16.2': ('कुण्डलैः\n', 'कुण्डलैः।\n'),                           # p.353: the text layer files the line's danda in the next column
    '2.16.6': ('।\nते ', 'ते '),                                     # p.353: (the danda belongs to 2.16.2)
    '2.114.2': ('नरवारणाम्\n', 'नरवारणाम्।\n'),                     # p.695: the text layer files the line's danda in the next column
    '2.114.6': ('।\nविध्वस्त', 'विध्वस्त'),                          # p.695: (the danda belongs to 2.114.2)
    '3.1.7': ('जिनाम्बरैः\n', 'जिनाम्बरैः।\n'),                       # p.715: the text layer files the line's danda in the next column
    '3.1.9': ('।\nब्रह्मविद्भि', 'ब्रह्मविद्भि'),                         # p.715: (the danda belongs to 3.1.7)
    '6.68.19': ('भ्रातॄ न्', 'भ्रातॄन्'),                                # p.1742: a stray space in the text layer
}
# Footnotes whose printed word spaces the text layer lacks; page -> [(old, new)], checked against the page image
NOTE_DONE = set()
NOTE_TEXT_FIX = {
    650: [('परेभ्योराजवल्लभात्', 'परेभ्यो राजवल्लभात्'), ('मानीचाप्यवमानितः', 'मानी चाप्यवमानितः')],
    1735: [('निशचर', 'निशाचर')],   # the text layer drops the ā sign the page prints
}
# Footnotes set in two columns; page -> x where the right column starts. Read the left column, then the right,
# so a row's two halves do not run together (pp.1326–1327: the numbered physiognomy verses under 5.35).
NOTE_TWO_COL = {1326: 220, 1327: 220}
# Starred footnotes whose star the page does not print; page -> canto the note belongs to, checked against the page
# image: p.1220's note on entering without passing through the gate glosses 5.4.1-2, not the end of canto 3
NOTE_CANTO_FIX = {1220: 4}
# English blocks whose printed punctuation the text layer leaves out; key -> (old, new), checked against the page image
EN_TEXT_FIX = {
    '2.91.11': ('द्विः परिमृज्य the sage', 'द्विः परिमृज्य, the sage'),      # p.614: comma after the inline Sanskrit
    '6.63.7': ('threefold duties', 'threefold† duties'),     # p.1705: the dagger is set in Helvetica, outside the text font
    '6.63.9': ('appointed time,', 'appointed time,‡'),       # p.1705: the same for the double dagger
    '1.24.7-14': ('(सरसो यौति याति) or and', '(सरसो यौति or याति) and'),   # p.139: the English "or" is printed between the two Sanskrit words
    '7.33.14': ('full moon. `', 'full moon.'),   # a stray mark in the text layer after the block's last word; the committed data never had it
    '7.5.1-15': ('formula— प्रभुशक्ति, उत्साहशक्ति मन्त्रशक्ति and or', 'formula—प्रभुशक्ति, उत्साहशक्ति and मन्त्रशक्ति or'),   # p.2024: the same for "and"
}

def reading_order(page):
    lines = [l for l in page['lines'] if not (l['y'] > 650)]   # running header and page number
    full = sorted([l for l in lines if l['col'] == 2], key=lambda l: -l['y'])
    cols = [l for l in lines if l['col'] in (0, 1)]
    out = []; top = 10_000
    cuts = [l['y'] for l in full] + [-10_000]
    fi = 0
    for cut in cuts:
        band = [l for l in cols if cut < l['y'] <= top]
        out += sorted([l for l in band if l['col'] == 0], key=lambda l: -l['y'])
        out += sorted([l for l in band if l['col'] == 1], key=lambda l: -l['y'])
        if fi < len(full):
            out.append(full[fi]); fi += 1
        top = cut
    return out

def kind(l):
    f, s, t = l['font'], l['size'], l['text']
    if l['fam'] == 'sa':
        if f.startswith('ChanakyaItalic'): return 'sa_colophon'
        if 12.5 <= s <= 14.5: return 'sa_verse'
        if 19 <= s <= 26: return 'sa_heading'
        if s > 14.5: return 'sa_title'
        if s < 12.5: return 'sa_note' if t.strip(' .') else 'skip'
    if l['fam'] == 'en':
        if f == 'NalandatimBold' and 12.5 <= s <= 13.5: return 'en_canto'
        if 11.5 <= s <= 12.5 and l['col'] == 2:
            return 'en_colophon' if clean(t).startswith('Thus end') else 'en_title'
        if 12.5 < s <= 13.5 and unbold(t).startswith('Canto'): return 'en_canto'
        if s > 13.5: return 'en_bigtitle'
        if 10.5 <= s <= 11.5:
            return 'en_colophon' if clean(t).startswith('Thus end') else 'en_text'
        if 9.5 <= s < 10.5: return 'en_note'
        if s < 7: return 'mark'
    if l['fam'].startswith('other') and l['size'] < 7: return 'mark'
    if l['fam'].startswith('other') and 9.5 <= l['size'] < 10.5 and l['text'].strip() in ('†', '‡'): return 'en_note'   # p.1705: footnote marks set in Helvetica
    if l['fam'].startswith('other') and l['size'] < 11.5 and l['text'].strip(' .').isdigit(): return 'en_note'
    return 'skip'

def unbold(s):
    """Headings are printed with five overlapping copies of each letter; keep one."""
    return re.sub(r'(.)\1{4}', r'\1', s)

def note_punct(page):
    """p.670: a full stop that ends a footnote is set in the text size and lands in the text layer as its own line,
    so the site put it at the start of the next verse's English and left the footnote without it.
    Give such a lone stop or comma the footnote size when it sits on a footnote row right after a footnote line."""
    notes = [l for l in page['lines'] if l['y'] <= 650 and kind(l) in ('sa_note', 'en_note')]
    for l in page['lines']:
        if l['fam'] == 'en' and l['y'] <= 650 and l['text'].strip() in ('.', ',', ';') and kind(l) == 'en_text' \
                and any(abs(n['y'] - l['y']) <= 2.5 and 0 <= l['x0'] - n.get('x1', n['x0']) <= 2 for n in notes):
            l['size'] = 10.0
    return page

def page_notes(page):
    """Footnote lines of a page, rebuilt row by row so Sanskrit quotations sit inside their English sentence."""
    items = []
    for l in page['lines']:
        if l['y'] > 650: continue
        k = kind(l)
        if k in ('sa_note', 'en_note') and not re.search(r'([^\s.])\1{4}', l['text']):   # fake-bold lines are headings, not notes
            t = decode(l['text']).strip() if k == 'sa_note' else clean(l['text'])
            if k == 'sa_note': t = re.sub(r'।\.$', '।', t)
            if k == 'sa_note': t = re.sub(r'^ः(?=\s)', ':', t)
            if k == 'sa_note' and re.match(r'\s*[vwxyz{|}~Æ]+\.', l['text']):   # pp.1326–1327: these list numbers print as 1., 2., 14.
                t = re.sub(r'^[०-९]+', lambda d: d.group().translate(str.maketrans('०१२३४५६७८९', '0123456789')), t)   # pp.371, 460: the English colon before a quotation is set in the Sanskrit font and decodes as a visarga   # p.184: the text layer adds a full stop after the danda that the page does not print
            items.append((l['y'], l['x0'], t, l.get('x1', l['x0']), k, l['text']))
    # p.489: an English line can run on past a gap left for a Sanskrit quotation set on the same row
    # ("compound [gap] will have to be split up as"); split it at that gap so the quotation lands in it.
    split = []
    for it in items:
        y, x0, t, x1, k, raw = it
        inside = [s for s in items if s[4] == 'sa_note' and abs(s[0] - y) <= 2.5 and x0 + 4 < s[1] < x1 - 4] if k == 'en_note' else []
        gaps = [m.start(1) for m in re.finditer(r'\S( {2,})(?=\S)', raw)]
        if len(inside) == 1 and not gaps:
            # pp.503, 1021: the gap is a single space, inside "( )" or nearest the quotation's place
            par = [m.start() + 1 for m in re.finditer(r'\( \)', raw)]
            want = (inside[0][1] - x0) / max(1.0, x1 - x0 - (inside[0][3] - inside[0][1])) * len(raw)   # the line's letters, not its gap
            sp = par or [m.start() for m in re.finditer(' ', raw)]
            gaps = [min(sp, key=lambda g: abs(g - want))] if sp else []
        if len(inside) == 1 and len(gaps) == 1:
            g = gaps[0]; a, b = clean(raw[:g]), clean(raw[g:])
            split += [(y, x0, a), (y, inside[0][1] + 0.01, b)]
        elif k == 'sa_note':
            # p.496: the reverse, a Sanskrit run whose text layer spans an English phrase set in its gap
            # ("‘‘वृक्षाः’’ [ (which is split up as] वृक्षश्च …"): split the Sanskrit at the space nearest that phrase.
            ens = sorted([e for e in items if e[4] == 'en_note' and abs(e[0] - y) <= 2.5 and x0 + 4 < e[1] and e[3] < x1 - 4 and e[5].strip()], key=lambda e: e[1])
            r = raw.strip(); sp = [m.start() for m in re.finditer(' ', r)]
            if ens and len(sp) >= len(ens):
                ends = [g for g in sp if decode(r[:g]).rstrip()[-1:] in '’”),;।']   # a quotation or gloss ends there (p.647)
                pool = ends if len(ends) >= len(ens) else sp
                letters = max(1.0, (x1 - x0) - sum(e[3] - e[1] for e in ens)); cuts = []; before = 0.0
                for e in ens:       # p.1705: one run can span several English phrases
                    want = (e[1] - x0 - before) / letters * len(r); before += e[3] - e[1]
                    left = [g for g in pool if g not in cuts and (not cuts or g > cuts[-1])]
                    if left: cuts.append(min(left, key=lambda g: abs(g - want)))
                if len(cuts) == len(ens):
                    bounds = [0] + cuts + [len(r)]; xs = [x0] + [e[3] + 0.01 for e in ens]
                    split += [(y, xs[n], decode(r[bounds[n]:bounds[n + 1]]).strip()) for n in range(len(xs))]
                else:
                    split.append((y, x0, t))
            else:
                split.append((y, x0, t))
        else:
            split.append((y, x0, t))
    items = split
    items.sort(key=lambda t: (t[1] >= NOTE_TWO_COL.get(page['page'], 1e9), -t[0], t[1]))
    rows = []
    for y, x, t in items:
        if rows and abs(rows[-1][0] - y) <= 2.5: rows[-1][1].append((x, t))
        else: rows.append([y, [(x, t)]])
    # A row of dots set a little above a footnote's Sanskrit quotation is the book's ellipsis inside it
    # (p.105 and p.209): put it back into the row below at its place, not drop it.
    for l in page['lines']:
        if l['fam'] != 'sa' or l['y'] > 650 or l['size'] >= 7 or l['text'].strip(' .') or not l['text'].strip(): continue
        below = [r for r in rows if 0 < l['y'] - r[0] <= 6]
        if not below: continue
        r = min(below, key=lambda r: l['y'] - r[0]); dots = l['text'].strip()
        span = [(i, x) for i, (x, t) in enumerate(r[1]) if x < l['x0'] and x + 4 < l['x0']]
        hit = None
        for i, (x, t) in enumerate(r[1]):
            src = next((m for m in page['lines'] if m['fam'] == 'sa' and abs(m['x0'] - x) < 0.01 and abs(m['y'] - r[0]) <= 2.5), None)
            if src and src['x0'] < l['x0'] < src['x1'] - 2: hit = (i, src)
        if hit:
            i, src = hit; x, t = r[1][i]
            want = (l['x0'] - src['x0']) / max(1.0, src['x1'] - src['x0']) * len(src['text'].strip())
            gaps = [m.start() for m in re.finditer(' ', t)] or [len(t)]
            g = min(gaps, key=lambda g: abs(g - want))
            r[1][i] = (x, t[:g] + ' ' + dots + t[g:])
        else:
            r[1].append((l['x0'], dots))
    out = []
    for y, parts in rows:
        txt = ' '.join(t for x, t in sorted(parts) if t)
        txt = re.sub(r'([’”)]) (?=[.,])', r'\1', txt)
        txt = re.sub(r'\( (?=\S)', '(', txt); txt = re.sub(r'(?<=\S) \)', ')', txt); txt = re.sub(r'(?<=\S) —', '—', txt)   # pp.503, 1021   # pp.489, 496: a full stop set right after a closing quote or bracket
        if txt: out.append(dict(page=page['page'], lang='mixed', text=txt))
    return out

def join_en(parts):
    out = ''
    for p in parts:
        para = p.startswith('\n')
        p = p.strip()
        if not p: continue
        if para and out:
            out += '\n' + p
        elif out.endswith('-') and (p[:1].islower() or (p[:1].isupper() and out[-2:-1].isalnum())):
            out += p                      # line-end hyphen kept as printed (Self-Knowledge, Time-Spirit)
        elif out.endswith('—'):
            out += p                      # the book sets the dash closed up; a line ending in one gets no space
        elif out:
            out += ' ' + p
        else:
            out = p
    return out

def parse(dump, first, last, kanda):
    cantos = []; cur = None
    sa_buf = []; en_buf = []; pending_sa = []
    notes = []; issues = []
    state = {'after_colophon': False}
    seen_en = {}
    def new_canto(n, page):
        nonlocal cur
        cur = dict(kanda=kanda, canto=n, page_start=page, heading_sa='', heading_en='', title_en=[],
                   verses_sa={}, verses_en={}, verse_pages={}, colophon_sa='', colophon_en=[], notes=[], page_end=page)
        cantos.append(cur)
    star_pending, star_target = [], None
    for p in range(first, last + 1):
        page = merge_inline_sa(merge_lone_marks(json.load(open(os.path.join(dump, 'p%04d.json' % p), encoding='utf-8'))))
        base = {}
        for l in page['lines']:
            if l['fam'] == 'en' and 10.5 <= l['size'] <= 11.5 and l['col'] in (0, 1):
                base[l['col']] = min(base.get(l['col'], 1e9), l['x0'])
        page = note_punct(page)
        if star_pending:
            (star_target or cur)['notes'] += star_pending
        notes_here = page_notes(page)
        # a starred footnote belongs to the canto whose line carries the star, which on a page
        # where a new canto begins is not always the first canto on the page
        star_pending = notes_here if any(n_['text'].startswith('*') for n_ in notes_here) else []
        if star_pending: notes_here = []
        star_target = None
        for l in reading_order(page):
            k = kind(l)
            if state.get('after_heading') and cur is not None and l['fam'] == 'en' and l['col'] == 2 and l['y'] < 650:
                t = clean(unbold(l['text'])).strip()
                if re.match(r'(An )?(Interpolated )?Canto\b', t):
                    cur['heading_en'] = t; state['after_heading'] = False; state['in_title'] = True
                    if star_pending and '*' in t:   # the star sits on the heading, e.g. "An Interpolated Canto*" (p.871)
                        cur['notes'] += star_pending; star_pending = []
                    continue
            if k in ('sa_verse', 'en_text') and l['col'] in (0, 1):
                state['after_heading'] = False
            if state.get('in_title') and cur is not None:
                if l['fam'] == 'en' and l['col'] == 2 and 10.5 <= l['size'] <= 13.5 and k in ('en_title', 'en_text', 'skip') \
                        and l['y'] < 650:
                    cur['title_en'].append(clean(l['text'])); continue
                if k not in ('skip', 'mark', 'en_note', 'sa_note'):
                    state['in_title'] = False
            if cur is not None and k in ('sa_title', 'sa_heading') and 'सम्पूर्ण' in decode(l['text']):
                end = decode(l['text']).strip()
                cur['kanda_end_sa'] = (cur.get('kanda_end_sa', '') + '\n' + end).strip(); continue
            if cur is not None and l['fam'] == 'en' and l['col'] == 2 and re.match(r'(.)\1{4}', l['text']) \
                    and re.match(r'(?i)(the )?end of', clean(unbold(l['text']))):
                end = clean(unbold(l['text'])).replace('°', '').strip()   # leftover of the overprinted Ṇ
                cur['kanda_end_en'] = (cur.get('kanda_end_en', '') + '\n' + end).strip(); continue
            if k == 'en_bigtitle' and cur is not None and not cur['heading_en'] and unbold(l['text']).startswith('Canto'):
                cur['heading_en'] = clean(unbold(l['text'])); continue
            if k in ('skip', 'mark', 'sa_title', 'en_bigtitle'):
                continue
            if k == 'sa_heading':
                head = decode(l['text']).strip()
                if 'प्रक्षिप्त' in head:
                    # an interpolated canto: the book prints it between two numbered cantos;
                    # it is labelled after the canto before it (56a, 56b, ...)
                    prev = [c for c in cantos if isinstance(c['canto'], int)]
                    base_n = prev[-1]['canto'] if prev else 0
                    k_ = sum(1 for c in cantos if isinstance(c['canto'], str) and c['canto'].startswith('%d' % base_n)
                             and c['canto'][len('%d' % base_n):].isalpha())
                    n = '%d%s' % (base_n, 'abcdefgh'[k_])
                else:
                    n = sum(1 for c in cantos if isinstance(c['canto'], int)) + 1
                new_canto(n, p)
                cur['interpolated'] = isinstance(n, str)
                cur['heading_sa'] = head
                state['after_colophon'] = False; state['after_heading'] = True
                continue
            if cur is None:
                continue
            cur['page_end'] = p
            if notes_here:
                cur['notes'] += notes_here; notes_here = []
            if star_pending:
                if star_target is None: star_target = cur
                if k in ('sa_verse', 'en_text') and l['col'] in (0, 1) and '*' in l['text']:
                    cur['notes'] += star_pending; star_pending = []
            if k == 'en_canto':
                cur['heading_en'] = clean(unbold(l['text'])); state['in_title'] = True
                if star_pending and '*' in cur['heading_en']:
                    cur['notes'] += star_pending; star_pending = []
                continue
            if k == 'en_title' and cur['colophon_en']:
                cur['colophon_en'].append(clean(l['text'])); continue   # second line of a colophon set in the title size
            if k == 'en_title':
                cur['title_en'].append(clean(l['text'])); continue
            if k == 'sa_colophon':
                cur['colophon_sa'] = (cur['colophon_sa'] + ' ' + decode(l['text'])).strip(); continue
            if k == 'en_colophon' or (cur['colophon_en'] and k == 'en_text' and l['col'] == 2):
                cur['colophon_en'].append(clean(l['text'])); continue
            if k in ('sa_note', 'en_note') and not re.search(r'([^\s.])\1{4}', l['text']):   # fake-bold lines are headings, not notes
                continue   # footnotes are read per page below
            if k == 'sa_verse':
                t = re.sub(r'\s+', ' ', decode(l['text'])).strip()
                t = re.sub(r'\s+(?=[।॥])', '', t)     # justification gaps before a daṇḍa
                if not t: continue
                if re.match(r'^॥\S*काण्ड\S* सम्पूर्ण\S*॥$', t) and not sa_buf:
                    cur['kanda_end_sa'] = (cur.get('kanda_end_sa', '') + '\n' + t).strip(); continue
                sa_buf.append(t)
                m = SA_NUM.search(t)
                if m:
                    num = int((m.group(1) or m.group(2)).translate(DEV))
                    lines = sa_buf[:-1] + [SA_NUM.sub('॥', t).rstrip()]
                    key = '%d.%s.%d' % (kanda, cur['canto'], num)
                    if key in cur['verses_sa'] and (p, num) in SA_FIX:
                        num = SA_FIX[(p, num)]; key = '%d.%s.%d' % (kanda, cur['canto'], num)
                    if key in cur['verses_sa']:
                        issues.append('duplicate Sanskrit verse %s on p.%d' % (key, p))
                    cur['verses_sa'][key] = '\n'.join(lines)
                    cur['verse_pages'][key] = p
                    sa_buf = []
                continue
            if k == 'en_text':
                t = clean(l['text'])
                if not t: continue
                indented = l['col'] in base and l['x0'] - base[l['col']] > 12
                en_buf.append(('\n' if indented else '') + t)
                m = EN_NUM.search(t)
                if m:
                    seen_en[(p, m.group(1))] = seen_en.get((p, m.group(1)), 0) + 1
                    fix = EN_FIX.get((p, m.group(1), seen_en[(p, m.group(1))]))
                    if fix:
                        a, _, b = fix.partition('-'); a = int(a); b = int(b) if b else None
                    else:
                        a = int(m.group(1).translate(LOOKALIKE)); b = int(m.group(2)) if m.group(2) else None
                    if b is not None and b < a:          # "(133-34)" means 133 to 134
                        sa_, sb = str(a), str(b); b = int(sa_[:len(sa_) - len(sb)] + sb)
                    body = join_en(en_buf)
                    body = EN_NUM.sub('', body).rstrip()
                    key = '%d.%s.%d' % (kanda, cur['canto'], a) + ('-%d' % b if b else '')
                    if key in cur['verses_en']:
                        issues.append('duplicate English %s on p.%d' % (key, p))
                    cur['verses_en'][key] = body
                    en_buf = []
                continue
    if star_pending:
        (star_target or cur)['notes'] += star_pending
    for pg, n in NOTE_CANTO_FIX.items():
        if first <= pg <= last:
            moved = [x for c_ in cantos for x in c_['notes'] if x.get('page') == pg]
            for c_ in cantos:
                c_['notes'] = [x for x in c_['notes'] if x.get('page') != pg]
            tgt = [c_ for c_ in cantos if c_['canto'] == n][0]
            tgt['notes'] = sorted(tgt['notes'] + moved, key=lambda x: x.get('page', 0))
    if sa_buf: issues.append('Sanskrit lines left without a verse number at the end: %r' % sa_buf)
    if en_buf: issues.append('English lines left without a verse number at the end: %r' % en_buf[:3])
    for c in cantos:
        for key, (a, b) in SA_TEXT_FIX.items():
            k, cn, v = key.split('.')
            if int(k) != kanda or str(c['canto']) != cn: continue
            if v == 'colophon':
                assert a in c['colophon_sa'], key; c['colophon_sa'] = c['colophon_sa'].replace(a, b)
            else:
                vs = c['verses_sa']; vk = key
                assert a in vs[vk], key; vs[vk] = vs[vk].replace(a, b)
        for n_ in c['notes']:
            for a, b in NOTE_TEXT_FIX.get(n_['page'], []):
                if a in n_['text']: n_['text'] = n_['text'].replace(a, b); NOTE_DONE.add((n_['page'], a))
        for key, (a, b) in EN_TEXT_FIX.items():
            k, cn, v = key.split('.')
            if int(k) != kanda or str(c['canto']) != cn: continue
            ve = c['verses_en']
            assert a in ve[key], key; ve[key] = ve[key].replace(a, b)
    for pg_, fixes in NOTE_TEXT_FIX.items():
        if first <= pg_ <= last:
            for a, b in fixes: assert (pg_, a) in NOTE_DONE, (pg_, a)
    return cantos, issues

if __name__ == '__main__':
    dump, a, b, kanda, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    cantos, issues = parse(dump, a, b, kanda)
    json.dump(dict(cantos=cantos, issues=issues), open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for i in issues: print('ISSUE', i)
    print(len(cantos), 'cantos')

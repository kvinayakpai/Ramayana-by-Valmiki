"""Write the parsed cantos of one kanda into the repo's data files.

Usage: python3 export_data.py PARSED.json KANDA_NO KANDA_SLUG [FIRST_CANTO LAST_CANTO]
Writes data/sa/, data/en/, data/notes/ and data/cantos/ files named N-slug.json,
one verse per line so that changes read well in git.
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def keyorder(k):
    parts = k.split('.')
    last = parts[-1].split('-')[0]
    # canto labels like 56a (an interpolated canto) sort right after 56
    out = []
    for x in parts[:-1] + [last]:
        m = re.match(r'(\d+)([a-z]*)$', x); out.append((int(m.group(1)), m.group(2)))
    return tuple(out)

def write_map(path, d):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    keys = sorted(d, key=keyorder)
    with open(path, 'w', encoding='utf-8') as f:
        f.write('{\n')
        for i, k in enumerate(keys):
            f.write(json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(d[k], ensure_ascii=False))
            f.write(',\n' if i < len(keys) - 1 else '\n')
        f.write('}\n')

MARK = re.compile(r'^(\*+|†|‡|\d+\.)\s')

def merge_notes(notes):
    """Footnote lines become paragraphs: a new note starts at a mark such as '*' or '1.'."""
    out = []
    for n in notes:
        t = n['text'].strip()
        if not t: continue
        # p.1326: an English lead-in line ("We have read in the Bālakāṇḍa—") that follows a finished Sanskrit
        # quotation introduces the next one, so it starts a paragraph of its own.
        lead_in = bool(re.match(r'[A-Z][^।॥]*—$', t)) and out and out[-1]['text'].endswith(('॥', '।'))
        if out and out[-1]['page'] == n['page'] and not MARK.match(t) and not lead_in:
            prev = out[-1]['text']
            out[-1]['text'] = prev + t if prev.endswith('-') and t[:1].islower() else prev + ' ' + t
        else:
            out.append(dict(page=n['page'], text=t))
    return out

def main():
    src, kanda, slug = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    lo = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    hi = int(sys.argv[5]) if len(sys.argv) > 5 else 10_000
    data = json.load(open(src, encoding='utf-8'))
    sa, en, notes, cantos = {}, {}, {}, []
    for c in data['cantos']:
        if not (lo <= int(str(c['canto']).rstrip('abcdefgh')) <= hi): continue
        sa.update(c['verses_sa']); en.update(c['verses_en'])
        tag = '%d.%s' % (kanda, c['canto'])
        if c['notes']:
            notes[tag] = merge_notes(c['notes'])
        cantos.append({k: c[k] for k in ('kanda', 'canto', 'heading_sa', 'heading_en', 'title_en',
                                          'colophon_sa', 'colophon_en', 'page_start', 'page_end')}
                      | ({'interpolated': True} if c.get('interpolated') else {})
                      | ({'kanda_end_sa': c['kanda_end_sa']} if c.get('kanda_end_sa') else {})
                      | ({'kanda_end_en': c['kanda_end_en']} if c.get('kanda_end_en') else {})
                      | {'verses': len(c['verses_sa']), 'verse_pages': c['verse_pages']})
    name = '%d-%s.json' % (kanda, slug)
    write_map(os.path.join(ROOT, 'data', 'sa', name), sa)
    write_map(os.path.join(ROOT, 'data', 'en', name), en)
    write_map(os.path.join(ROOT, 'data', 'notes', name), notes)
    os.makedirs(os.path.join(ROOT, 'data', 'cantos'), exist_ok=True)
    with open(os.path.join(ROOT, 'data', 'cantos', name), 'w', encoding='utf-8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False) for c in cantos) + '\n]\n')
    print(name, len(cantos), 'cantos', len(sa), 'Sanskrit verses', len(en), 'English blocks')

if __name__ == '__main__':
    main()

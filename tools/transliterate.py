"""Write the Sanskrit verses in Kannada script and in IAST, letter for letter from data/sa.
Nothing is added or changed: these are the same verses in another script.
Usage: python3 tools/transliterate.py   (does every kanda in data/sa)"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def to_kannada(s):
    out = []
    for ch in s:
        o = ord(ch)
        if ch in '।॥': out.append(ch)                 # the daṇḍas are shared by both scripts
        elif ch == 'ॐ': out.append('ಓಂ')               # Kannada has no single OM sign
        elif 0x0900 <= o <= 0x097F: out.append(chr(o + 0x380))
        else: out.append(ch)
    return ''.join(out)

V = {'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū', 'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ॡ': 'ḹ',
     'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au'}
M = {'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ',
     'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au'}
C = {'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ', 'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
     'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
     'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'ḻ', 'व': 'v',
     'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h'}
OTHER = {'ं': 'ṃ', 'ः': 'ḥ', 'ँ': 'm̐', 'ऽ': "'", '।': '|', '॥': '||', 'ॐ': 'oṃ'}
DIG = str.maketrans('०१२३४५६७८९', '0123456789')

def to_iast(s):
    out = []; i = 0
    while i < len(s):
        ch = s[i]
        if ch in C:
            out.append(C[ch]); nxt = s[i + 1] if i + 1 < len(s) else ''
            if nxt == '्': i += 2; continue
            if nxt in M: out.append(M[nxt]); i += 2; continue
            out.append('a'); i += 1; continue
        if ch in V: out.append(V[ch])
        elif ch in OTHER: out.append(OTHER[ch])
        elif ch in M: out.append(M[ch])               # a stray sign: keep its sound
        elif ch == '्': pass
        else: out.append(ch)
        i += 1
    return ''.join(out).translate(DIG)

def write_map(path, d):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write('{\n' + ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in d.items()) + '\n}\n')

if __name__ == '__main__':
    left = set()
    for name in sorted(os.listdir(os.path.join(ROOT, 'data', 'sa'))):
        sa = json.load(open(os.path.join(ROOT, 'data', 'sa', name), encoding='utf-8'))
        kn = {k: to_kannada(v) for k, v in sa.items()}
        ia = {k: to_iast(v) for k, v in sa.items()}
        for v in ia.values(): left |= {c for c in v if 0x0900 <= ord(c) <= 0x097F}
        write_map(os.path.join(ROOT, 'data', 'kn', name), kn)
        write_map(os.path.join(ROOT, 'data', 'iast', name), ia)
        print(name, len(sa))
    if left: print('Devanagari left in IAST:', sorted(left)); sys.exit(1)

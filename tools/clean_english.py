"""Convert the book's English text layer (Nalanda fonts, legacy diacritic encoding) to Unicode.

The mapping was read from words in the book itself, for example Vålm∂ki -> Vālmīki,
Lak¶maƒa -> Lakṣmaṇa, DaƒŒaka -> Daṇḍaka, Citrakµu¢a -> Citrakūṭa, §R¶i -> Ṛṣi, Si≈hikå -> Siṁhikā (≈ is m with a dot above, √ m with a dot below, checked on pp.75, 1776, 248),
Uccai¨‹ravå -> Uccaiḥśravā, ªUrmilå -> Ūrmilā, K¡‹å‹wa -> Kṛśāśwa.
"""
import re, unicodedata

PAIRS = [
    ('§R', 'Ṛ'), ('ªU', 'Ū'), ('°N', 'Ṇ'),
]
CHARS = {
    'å': 'ā', 'Å': 'Ā', '∂': 'ī', '∫': 'Ī', 'ƒ': 'ṇ', 'Œ': 'ḍ', 'œ': 'Ḍ', '¢': 'ṭ', '¶': 'ṣ', '®': 'Ṣ',
    '‹': 'ś', '›': 'Ś', '≈': 'ṁ', '√': 'ṃ', 'À': 'Ṁ', '∆': 'ṅ', 'æ': 'ṛ', '¤': 'ñ', '¨': 'ḥ', '¡': 'ṛ',
    'ì': '“', 'î': '”', 'í': '’', 'ë': '‘', 'ó': '—', 'ñ': '–', '\xa0': ' ',
}

def clean(s):
    s = re.sub(r'µ ?u|u ?µ ?(?=[a-zāīūṇḍṭṣśṃṅṛñḥåƒŒ¢¶‹≈∆æ¤∂])|uµ', 'ū', s)
    s = s.replace('µ', 'ū')
    s = re.sub(r'R§ ?', '§R', s)
    for a, b in PAIRS:
        s = s.replace(a, b)
    s = ''.join(CHARS.get(ch, ch) for ch in s)
    # § is a dot set below the next capital (§T -> Ṭ, p.498); anywhere else it is a stray mark the page does not show (pp.1899, 2281)
    s = re.sub('§([A-Z])', lambda m: unicodedata.normalize('NFC', m.group(1) + '\u0323'), s).replace('§', '')
    s = re.sub(r'[ \t]+', ' ', s)
    return s.strip()

if __name__ == '__main__':
    import sys
    for line in sys.stdin:
        print(clean(line.rstrip('\n')))

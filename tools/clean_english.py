"""Convert the book's English text layer (Nalanda fonts, legacy diacritic encoding) to Unicode.

The mapping was read from words in the book itself, for example Vålm∂ki -> Vālmīki,
Lak¶maƒa -> Lakṣmaṇa, DaƒŒaka -> Daṇḍaka, Citrakµu¢a -> Citrakūṭa, §R¶i -> Ṛṣi,
Uccai¨‹ravå -> Uccaiḥśravā, ªUrmilå -> Ūrmilā, K¡‹å‹wa -> Kṛśāśwa.
"""
import re

PAIRS = [
    ('§R', 'Ṛ'), ('ªU', 'Ū'), ('°N', 'Ṇ'),
]
CHARS = {
    'å': 'ā', 'Å': 'Ā', '∂': 'ī', '∫': 'Ī', 'ƒ': 'ṇ', 'Œ': 'ḍ', 'œ': 'Ḍ', '¢': 'ṭ', '¶': 'ṣ', '®': 'Ṣ',
    '‹': 'ś', '›': 'Ś', '≈': 'ṃ', '√': 'ṃ', 'À': 'Ṃ', '∆': 'ṅ', 'æ': 'ṛ', '¤': 'ñ', '¨': 'ḥ', '¡': 'ṛ',
    'ì': '“', 'î': '”', 'í': '’', 'ë': '‘', 'ó': '—', 'ñ': '–', '\xa0': ' ',
}

def clean(s):
    s = re.sub(r'µ ?u|u ?µ ?(?=[a-zāīūṇḍṭṣśṃṅṛñḥåƒŒ¢¶‹≈∆æ¤∂])|uµ', 'ū', s)
    s = s.replace('µ', 'ū')
    s = re.sub(r'R§ ?', '§R', s)
    for a, b in PAIRS:
        s = s.replace(a, b)
    s = ''.join(CHARS.get(ch, ch) for ch in s)
    s = re.sub(r'[ \t]+', ' ', s)
    return s.strip()

if __name__ == '__main__':
    import sys
    for line in sys.stdin:
        print(clean(line.rstrip('\n')))

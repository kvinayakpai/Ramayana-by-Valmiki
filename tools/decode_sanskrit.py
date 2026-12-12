"""Convert the book's legacy Chanakya-font text layer to Unicode Devanagari.

The PDF's Sanskrit uses the Chanakya family with a private glyph encoding.
Each glyph is mapped below to a token; tokens are then assembled into
syllables so that the pre-base i-sign and the reph (र्) land in Unicode order.
Every mapping was read from the font's own glyph outlines and checked against
words in the book; uncertain ones are marked in GLYPH_NOTES.
"""
import re

H = '्'  # virama
# token kinds: F full consonant(s), A half consonant ending in virama, S subscript joiner,
# V vowel sign, P pre-base vowel sign, R reph, M modifier (ं ँ ः), I independent vowel,
# X literal text (punctuation, digits), B blank (dropped), K virama
G = {}
def add(kind, chars, val):
    for ch in chars:
        G[ch] = (kind, val)

# full consonants and full conjunct glyphs
for ch, v in {
    '∑': 'क', 'π': 'ख', 'ª': 'ग', 'ø': 'च', '¿': 'छ', '¡': 'ज', '≈': 'ट', '∆': 'ठ',
    '«': 'ड', '…': 'ढ', 'Ã': 'त', 'Õ': 'थ', 'Œ': 'द', 'º': 'द', 'œ': 'ध', 'Ÿ': 'न', '¬': 'प',
    '»': 'फ', '’': 'ब', '÷': 'भ', '◊': 'म', 'ÿ': 'य', '⁄': 'र', '‹': 'ल', 'ﬂ': 'व', 'fl': 'व',
    '·': 'ष', '‚': 'स', '„': 'ह', 'æ': 'ङ', 'o': 'श', 'µ': 'द्ब्र',
    'Q': 'क्त', '`': 'क्व', '^': 'ट्ट', 'C': 'ष्ट', 'D': 'ष्ठ', 'E': 'श्व', 'F': 'स्न',
    'd': 'स्र', 'L': 'रु', 'M': 'रू', 'N': 'हृ', 'O': 'ह्र', 'V': 'ङ्क', 'W': 'ङ्ख', 'X': 'ङ्ग',
    'Y': 'ङ्घ', 'T': 'ञ्ज', '@': 'ञ्च', '#': 'प्त', '%': 'त्न', 'e': 'द्ग', 'g': 'द्द', 'h': 'द्ध',
    'i': 'द्ब', 'j': 'द्भ', 'k': 'द्म', 'l': 'द्य', 'm': 'द्व', 'p': 'श्च', 'q': 'ह्न', 
    's': 'ह्य', 't': 'ह्ल', 'u': 'ह्व', 'ˆ': 'ह्ण', '¶': 'ष्ट्व', 'Ñ': 'ल्ल',
}.items():
    G[ch] = ('F', v)
# half consonants (complete with the ा stroke Ê)
for ch, v in {
    'Ä': 'क्', 'Å': 'ख्', 'Ç': 'ग्', 'É': 'घ्', 'ë': 'च्', 'Ö': 'ज्', 'Ü': 'ञ्', 'á': 'ण्',
    'à': 'त्', 'â': 'थ्', 'ä': 'ध्', 'ã': 'न्', 'å': 'प्', 'ç': 'फ्', 'é': 'ब्', 'è': 'भ्',
    'ê': 'म्', 'À': 'ल्', '√': 'व्', '‡': 'श्', 'c': 'ष्', 'S': 'स्', 'ü': 'श्र्', 'ˇ': 'क्ष्',
    'ô': 'ज्ञ्', 'r': 'ह्म्', 'ò': 'त्र्', 'û': 'त्त्', 'Û': 'न्न्', 'ì': 'च्च्', 'î': 'ज्ज्', 'ƒ': 'य्', '¤': 'झ्',
}.items():
    G[ch] = ('A', v)
add('S', '˝˛', 'र')
G['K'] = ('S', 'य'); G['A'] = ('S', 'न')
G['˜'] = ('K', H)
for ch, v in {'Ê': 'ा', 'Ë': 'ी', 'È': 'ु', '‰': 'ु', 'Í': 'ू', 'Â': 'ू', 'Î': 'ृ',
              '': 'े', '‘': 'े', 'Ò': 'ै', 'Ù': 'ो', 'ı': 'ौ'}.items():
    G[ch] = ('V', v)
G['Á'] = ('P', ('', ''))       # ि
G['Ì'] = ('P', ('R', ''))      # ि with reph
G['Ï'] = ('P', ('R', 'ं'))     # ि with reph and anusvara
G['®'] = ('P', ('', 'ं'))      # ि with anusvara
G['¸'] = ('R', '')
G['Z'] = ('R', 'ं')
for ch, v in {'¢': 'ं', '¥': 'ं', '°': 'ँ', '—': 'ः'}.items():
    G[ch] = ('M', v)
for ch, v in {'•': 'अ', 'ß': 'इ', '©': 'उ', '™': 'ऊ', '´': 'ऋ', '∞': 'ए'}.items():
    G[ch] = ('I', v)
for ch, v in {'˘': 'ऽ', '˙': 'ॐ', '–': '।', 'H': '॥', ' ': ' ', '-': '-', ',': ',', '.': '.',
              '(': '(', ')': ')', ';': ';', '*': '*', 'ó': '—', '!': '!', '?': '?', ':': ':',
              '“': '‘', '”': '’'}.items():   # this font prints these two as single quotes (pp. 89, 105, 209, 1163, 1923)
    G[ch] = ('X', v)
for i, d in enumerate('0123456789'):
    G[d] = ('X', chr(0x0966 + i))
for d, n in zip('vwxyz{|}~Æ', [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]):
    G[d] = ('X', chr(0x0966 + n))
add('B', 'U§Ô', '')

GLYPH_NOTES = {
    '‘': 'seen 4 times; read as the e-sign, check on the page',
    'ƒ': 'read as य् (कैकेय्याः, सरय्वाः, आनाय्य)',
    '®': 'read as ि with anusvara; rare',
    'Ñ': 'once, read as ल्ल in उल्लङ्घ्य',
    'µ': 'once, read as द्ब्र in तद्ब्राह्मम्',
}

INDEP_SIGN = {('अ', 'ा'): 'आ', ('आ', 'े'): 'ओ', ('आ', 'ै'): 'औ', ('अ', 'ो'): 'ओ', ('अ', 'ौ'): 'औ',
              ('ए', 'ै'): 'ऐ', ('ए', 'े'): 'ऐ', ('इ', 'R'): 'ई', ('अ', 'ॊ'): 'ओ'}

class Syl:
    __slots__ = ('cons', 'vow', 'mods', 'reph', 'pre', 'indep')
    def __init__(self):
        self.cons = ''; self.vow = ''; self.mods = ''; self.reph = False; self.pre = None; self.indep = ''
    def open_cluster(self):
        return self.cons.endswith(H) and not self.vow and not self.indep
    def text(self):
        if self.indep:
            return ('र्' if self.reph else '') + self.indep + self.vow + self.mods
        out = ('र्' if self.reph else '') + self.cons
        if self.pre is not None:
            out += 'ि'
        return out + self.vow + self.mods

def decode(s, unknown=None):
    s = re.sub('([ÁÌÏ®]) +(¢)(.)', r'\1\3\2', s)
    s = re.sub('Î +Î', 'ÎÎ', s)     # the two halves of ॄ, sometimes set apart (भ्रातॄंश्च, p.1758)
    out = []        # list of Syl or literal strings
    pend = None     # pending pre-base sign (reph flag, mod)
    cur = None
    def new():
        nonlocal cur, pend
        cur = Syl(); out.append(cur)
        if pend is not None:
            cur.pre = pend
            if pend[0] == 'R': cur.reph = True
            if pend[1]: cur.mods += pend[1]
            pend = None
        return cur
    last = None     # kind of the previous glyph token
    for ch in s:
        kind, val = G.get(ch, ('?', ch))
        if kind == 'B':
            continue
        prev, last = last, kind
        if kind == '?':
            if unknown is not None: unknown.append(ch)
            out.append('⁇' + ch); cur = None; continue
        if kind in ('F', 'A'):
            if cur is not None and cur.open_cluster():
                cur.cons += val
                if pend is not None and cur.pre is None:
                    cur.pre = pend
                    if pend[0] == 'R': cur.reph = True
                    if pend[1]: cur.mods += pend[1]
                    pend = None
            else:
                new().cons = val
        elif kind == 'S':
            if cur is None or cur.indep:
                new().cons = H + val
            elif cur.cons.endswith(H):
                cur.cons += val
                if prev in ('A', 'K') and val == 'र':
                    cur.cons += H     # a half glyph, or a virama set before the र-stroke, stays half: ग्र् + य = ग्र्य (ऐकाग्र्यं, p.163; अग्र्याभिः, p.241)
            else:
                cur.cons += H + val
        elif kind == 'K':
            if cur is not None and not cur.vow and not cur.indep and cur.cons and not cur.cons.endswith(H):
                cur.cons += H
        elif kind == 'V':
            if cur is None:
                new()
            if cur.open_cluster() and val in ('ा', 'ो', 'ौ'):
                cur.cons = cur.cons[:-1]          # the stem completes the half form
                if val == 'ो': cur.vow += 'े'
                elif val == 'ौ': cur.vow += 'ै'
                continue
            if val == 'ृ' and cur.vow.endswith('ृ'):
                cur.vow = cur.vow[:-1] + 'ॄ'      # the book prints the long ṝ-sign as two ṛ-signs (भ्रातॄन्)
                continue
            if cur.vow.endswith(val):
                continue                          # doubled sign in the text layer
            if cur.indep and not cur.vow and (cur.indep, val) in INDEP_SIGN:
                cur.indep = INDEP_SIGN[(cur.indep, val)]; continue
            if cur.vow == 'ा' and val == 'े': cur.vow = 'ो'
            elif cur.vow == 'ा' and val == 'ै': cur.vow = 'ौ'
            elif cur.vow == 'े' and val == 'ा': cur.vow = 'ो'
            else: cur.vow += val
        elif kind == 'P':
            pend = val
        elif kind == 'R':
            if cur is None:
                new()
            if cur.indep == 'इ' and not cur.vow:
                cur.indep = 'ई'
            else:
                cur.reph = True
            cur.mods += val
        elif kind == 'M':
            if cur is None:
                new()
            cur.mods += val
        elif kind == 'I':
            new().indep = val
        else:  # literal
            out.append(val); cur = None
    res = ''.join(o if isinstance(o, str) else o.text() for o in out)
    if pend is not None:
        res += 'ि⁇'
    return res

if __name__ == '__main__':
    import sys
    for line in sys.stdin:
        print(decode(line.rstrip('\n')))

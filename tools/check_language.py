"""Contamination check: each language's translation must hold only that language's script.

His rule: any text in another language on a language page is contamination (for example English words
on the Kannada page). This checks data/tr/<lang>/*.json:
  sa, hi : Devanagari letters and Devanagari digits only
  kn     : Kannada letters and Kannada digits only (Sanskrit quoted in a note is written in Kannada letters)
Allowed everywhere: spaces, punctuation (including the dandas । ॥), quotation marks, dashes and the footnote mark *.
Not allowed: Latin letters (English, IAST), ASCII digits, any other script.
Usage: python3 tools/check_language.py        exits 1 and lists every finding when anything is wrong.
The site's own words (menus, labels, notices, the map) are checked by tools/check_site.js."""
import json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OWN = {'sa': (0x0900, 0x097F), 'hi': (0x0900, 0x097F), 'kn': (0x0C80, 0x0CFF)}
SHARED = set('।॥')   # the dandas are used by both scripts

def foreign(text, lang):
    """Return the characters of text that do not belong on the page of lang ('' when clean)."""
    lo, hi = OWN[lang]
    out = []
    for ch in text:
        o = ord(ch)
        if lo <= o <= hi or ch in SHARED: continue
        cat = unicodedata.category(ch)
        if cat[0] in 'PZS' and not ch.isalnum(): continue          # punctuation, spaces, symbols
        if ch in '\n\t': continue
        out.append(ch)                                               # letters, digits or marks of another script
    return ''.join(out)

def main():
    found = 0
    base = os.path.join(ROOT, 'data/tr')
    for lang in sorted(os.listdir(base)):
        for fn in sorted(os.listdir(os.path.join(base, lang))):
            d = json.load(open(os.path.join(base, lang, fn)))
            for k, v in d.items():
                bad = foreign(v, lang)
                if bad:
                    found += 1
                    print('%s %s %s: %s' % (lang, fn, k, bad[:40]))
    print('check_language: %d finding(s)' % found)
    sys.exit(1 if found else 0)

if __name__ == '__main__':
    main()

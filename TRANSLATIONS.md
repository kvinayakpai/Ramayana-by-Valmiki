# Translations of the book's English (draft, awaiting native review)

The book prints the Sanskrit text and an English translation. The viewer's देव, हिंदी and ಕನ್ನಡ tabs show that
English translation turned into Sanskrit, Hindi and Kannada. These are drafts made from the book's English only:
nothing is added, nothing is taken from other translations or commentaries, and names and the book's own glosses
in brackets are kept. Units are kept as the book gives them (miles stay miles). None of it has been checked by a
native reader yet, and the site says so above every translated canto.

- Files: `data/tr/sa/`, `data/tr/hi/`, `data/tr/kn/`, one per kāṇḍa, keyed exactly like `data/en/`
  (verse or verse range), plus `k.c.title` (the canto's title) and `k.c.colophon` (its closing line).
- Each canto is merged with `tools/merge_translation.py LANG KANDA CANTO FILE.json`, which refuses a canto that
  misses any English block, adds a key the book does not have, or leaves Latin letters in the text.
- Work goes one canto at a time, all three languages, with a commit after each batch.
- Where a canto is not done yet, the tab shows the book's English with a line saying the translation is pending.

## Progress

| Kāṇḍa | Cantos done |
|---|---|
| Bālakāṇḍa | 4 of 77 |

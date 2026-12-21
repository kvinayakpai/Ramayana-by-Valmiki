# Translations of the book's English (draft, awaiting native review)

The book prints the Sanskrit text and an English translation. The viewer's देव, हिंदी and ಕನ್ನಡ tabs show that
English translation turned into Sanskrit, Hindi and Kannada. These are drafts made from the book's English only:
nothing is added, nothing is taken from other translations or commentaries, and names and the book's own glosses
in brackets are kept. Units are kept as the book gives them (miles stay miles). None of it has been checked by a
native reader yet, and the site says so above every translated canto.

- Files: `data/tr/sa/`, `data/tr/hi/`, `data/tr/kn/`, one per kāṇḍa, keyed exactly like `data/en/`
  (verse or verse range), plus `k.c.title` (the canto's title), `k.c.colophon` (its closing line) and
  `k.c.note1`, `k.c.note2` … (the book's footnotes for that canto, `data/notes/`).
- Each canto is merged with `tools/merge_translation.py LANG KANDA CANTO FILE.json`, which refuses a canto that
  misses any English block or footnote, adds a key the book does not have, or holds text in another script.
- Work goes one canto at a time, all three languages, with a commit after each batch.

## The English text

The book's English has been corrected only for printing errors: misspelt words, stray spaces and misplaced
quotation marks (`tools/fix_english_typos.py`, and by hand in Yuddhakāṇḍa and Uttarakāṇḍa). Its meaning is
unchanged, and the site's home page carries this note in every language.

## One language per page

Any text in another language on a language page is contamination (for example English words on the Kannada page).
So under देव, हिंदी and ಕನ್ನಡ:
- Menus, labels, notices, numbers and references are in that language and its own digits (वा.रा. १.२.११, ವಾ.ರಾ. ೧.೨.೧೧).
- Where a canto, title, closing line or footnote is not translated yet, the page says so in its own language. It never
  shows the book's English instead. Names, focus and search show the translation, or the Sanskrit verse itself in the
  page's script until the canto is translated.
- Names are written letter for letter in the page's script from the book's spelling (Jaṭāyu → जटायु, ಜಟಾಯು).
- Sanskrit quoted in a footnote is written in Kannada letters on the Kannada page.
- The only exception is the language switcher at the top (EN देव हिंदी ಕನ್ನಡ).

Two checks run on every batch and must report nothing:
- `python3 tools/check_language.py`: every translation file holds only its own script and digits.
- `node tools/check_site.js`: renders every view of the site in each language (every canto, names, focus, search,
  map, chat) and every label, and reports any letter or digit of another script. It also checks that every canto
  shows all of the book's verses and English blocks.

## Progress

| Kāṇḍa | Cantos done |
|---|---|
| Bālakāṇḍa | 77 of 77 |
| Ayodhyākāṇḍa | 119 of 119 |
| Araṇyakāṇḍa | 76 of 76 (cantos 1 to 75 and 56a) |
| Kiṣkindhākāṇḍa | 67 of 67 |
| Sundarakāṇḍa | 68 of 68 |
| Yuddhakāṇḍa | 128 of 128 |
| Uttarakāṇḍa | 113 of 113 |

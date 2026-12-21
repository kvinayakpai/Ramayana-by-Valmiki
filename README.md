# Vālmīki Rāmāyaṇa

A verse-by-verse reading site for the Vālmīki Rāmāyaṇa, built only from the Gita Press edition (Sanskrit text with English translation). See `SOURCE_RULE.md`.

## Where things are

| Path | What it holds |
|---|---|
| `Valmiki Ramayana.pdf` | The source book |
| `data/sa/N-kanda.json` | Sanskrit verses, keyed `kanda.canto.verse` (for example `1.1.1`); the two half-lines are separated by a line break |
| `data/kn/N-kanda.json`, `data/iast/N-kanda.json` | The same Sanskrit verses in Kannada script and in IAST, made letter for letter by `tools/transliterate.py` |
| `data/en/N-kanda.json` | The book's English, keyed the same way; where the book translates several verses together the key is a range (`1.1.19-22`); paragraph breaks are kept |
| `data/cantos/N-kanda.json` | Each canto's headings, title, closing lines (colophon), page range and the page of each verse |
| `data/notes/N-kanda.json` | The book's footnotes, by canto and page |
| `viewer.html`, `site/viewer.js`, `site/viewer.css`, `site/viewer-ramayana.css` | The viewer, laid out like the Bhagavadgita viewer: Kāṇḍas (verse cards with the book's translation), Names, Focus (every verse for one name), Map, search, and Chat. EN shows the Sanskrit in IAST, देव and हिंदी in Devanāgarī, ಕನ್ನಡ in Kannada letters. The translation is the book's English under EN; under देव, हिंदी and ಕನ್ನಡ it is a draft Sanskrit, Hindi or Kannada translation of that English, awaiting native review. Each language page shows only its own language (see `TRANSLATIONS.md`). `index.html` opens it. |
| `data/index.json` | The kandas that are ready, made by `tools/build_index.py` |
| `data/names.json` | Index of names: each name as the book's English prints it, with the English blocks where it appears, made by `tools/build_names.py` |
| `tools/` | The scripts that read the book (see below) |
| `_state.txt` | Where the work stands |
| `OVERRIDES.md` | Every hand correction, with date and exact words |

## How the text is read

The book's PDF has a text layer in old non-Unicode fonts: Chanakya for Sanskrit and Nalanda for English.

1. `tools/dump_pages.py` reads every character with its font, size and position, and writes one line list per page (two columns, headings and closing lines across the page).
2. `tools/decode_sanskrit.py` maps each Chanakya glyph to Unicode Devanagari and puts the i-sign and the r-hook (reph) in Unicode order. The glyph table was read from the font's own outlines and checked against words in the book.
3. `tools/clean_english.py` maps the Nalanda diacritics to Unicode (Vålm∂ki → Vālmīki, DaƒŒaka → Daṇḍaka, §R¶i → Ṛṣi).
4. `tools/parse_book.py` splits each kanda into cantos, verses, English blocks, headings, closing lines and footnotes.
5. `tools/check_cantos.py` checks that verse numbers run 1..N, that every Sanskrit verse has exactly one English block and that each closing line names its own canto.
6. `tools/export_data.py` writes the `data/` files.
7. `tools/transliterate.py` writes the Kannada and IAST versions, and `tools/build_index.py` writes `data/index.json` for the site.
8. `tools/build_names.py` writes the index of names. A word counts as a name when the book never prints it in lower case and it either has a diacritic or is capitalised mid-sentence at least three times; a short list of ordinary English words is left out. Spellings are not merged.
9. `tools/proofread.py` traces every printed line of every page into the site's data and lists any line it cannot find, with its page. This is a coverage check of the text layer, not the line-by-line proofread against the scans, which is still open.
10. `tools/audit.py` runs the audit passes: content gaps, verse numbers or daṇḍas in the wrong text, rare characters and duplicates. Each finding is checked against the page image; what was fixed and what was left as printed is in `OVERRIDES.md`.
11. `tools/fix_english_typos.py` corrects printing errors in the book's English: misspelt words (alongwith → along with, prusuit → pursuit, lndra → Indra) and stray spaces before punctuation. It changes no meaning. In Yuddhakāṇḍa and Uttarakāṇḍa the misplaced quotation marks were also corrected by hand, canto by canto. Run it again after `tools/export_data.py`, which rewrites `data/` from the PDF.

## Kandas

| No. | Kanda | Cantos | PDF pages |
|---|---|---|---|
| 1 | Bālakāṇḍa | 77 | 59–282 |
| 2 | Ayodhyākāṇḍa | 119 | 283–714 |
| 3 | Araṇyakāṇḍa | 75 | 715–928 |
| 4 | Kiṣkindhākāṇḍa | 67 | 929–1168 |
| 5 | Sundarakāṇḍa | 68 | 1169–1459 |
| 6 | Yuddhakāṇḍa | 128 | 1460–2011 |
| 7 | Uttarakāṇḍa | 111 | 2012–2303 |

The canto counts are the book's own closing lines. The book also prints a few interpolated cantos (प्रक्षिप्तः सर्गः) between numbered ones; they are kept, labelled after the canto before them (for example `3.56a`), and marked `interpolated` in `data/cantos`; the data files say which kandas are done so far (`_state.txt`).

## The viewer and the Gītā viewer

The viewer follows the layout of the Bhagavadgita viewer (`viewer.html` in the Bhagavadgita repo) and uses its stylesheet (`site/viewer.css`). What differs:

- No Bridge or concept tiers: those come from the Gītā's concept graph and commentary, and this book has neither. Browse lists the names the book prints instead, and Focus shows every verse where a name appears.
- The Map is drawn only from the book: the seven kāṇḍas, their cantos in order, and the names index (`data/names.json`), with each name joined to the kāṇḍas or cantos where the book's English prints it and the line's thickness giving the number of verse blocks. Choose a kāṇḍa to see its cantos and its most frequent names, and a canto to see every name in it with the cantos before and after. Tapping a kāṇḍa or canto opens it; tapping a name opens its Focus page.
- The हिंदी tab, like देव and ಕನ್ನಡ, shows a draft translation of the book's English (`TRANSLATIONS.md`).
- No commentary toggle: the book has a translation only, so the toggle shows or hides the book's English translation.
- Chat uses the reader's own Anthropic API key, stored in the browser under the same name as the Gītā viewer's, so a key entered there works here. For each question it finds the verses of the book's English translation that match it and asks the model to answer only from those verses, with references. The verses it searched are listed under each answer.

# Overrides

Every place where the published text differs from the book's text layer, with the date, the verse, the layer's words, the printed words and why. None of these changes the wording of a verse or of the English; they only correct a verse number the book misprints, so each verse sits under the right number.

| Date | Verse | Text layer | Printed page | Reason |
|---|---|---|---|---|
| 2026-12-12 | 5.58.69 (English) | ends "(99)" | p.1422 prints "(99)" after the English of verse 69 | Misprint; the block translates verse 69, and (99) comes again on p.1424 |
| 2026-12-12 | 6.17.64 (Sanskrit) | ends "॥६३॥" | p.1516 prints ॥६३॥ twice | Misprint; the second is verse 64 (English (64) follows it) |
| 2026-12-12 | 6.32.7-8 (English) | ends "(8)" | p.1572 prints (8) after one block covering verses 7 and 8 | The block begins with verse 7 ("Regaining consciousness…"); kept as one block for 7–8 |
| 2026-12-12 | 6.61.26 (Sanskrit) | ends "॥२५॥" | p.1700 prints ॥२५॥ twice | Misprint; the second is verse 26 |
| 2026-12-12 | 6.97.36 (English) | ends "(35)" | p.1883 prints (35) twice | Misprint; the second is verse 36 |
| 2026-12-12 | 7.20.23 (Sanskrit) | ends "॥२२॥" | p.2076 prints ॥२२॥ twice | Misprint; the second is verse 23 |

## What the book itself leaves out (kept as printed)

| Verse | Page | What is printed |
|---|---|---|
| 5.1.154 | 1205 | The English (154) with no Sanskrit verse 154 |
| 7.15.1–5 | 2058–2059 | Sanskrit verses 1–5 with no English; the English starts at (6) |

## Read as printed

- Verse numbers the book sets with look-alike letters, such as "(I)" for (1) at 5.37.1 and "(l00)" for (100) at 5.58.100, are read as numbers.
- Short ranges such as "(133-34)" at 6.59 are read as 133 to 134.
- A few verses are printed on a single line (for example 2.113.25 and 3.2.9); `tools/check_cantos.py` lists them as notes.

## Sanskrit letters fixed after the line trace and letter check (2026-12-12)

- **Long ṝ (ॄ):** the book prints the long ṝ-sign as two ṛ-signs. The decoder used to drop the second as a doubled sign, so words like भ्रातॄन्, पितॄणां, मातॄः read with a short ṛ. `tools/decode_sanskrit.py` now joins the two into ॄ, also when the text layer puts a space between them (भ्रातॄंश्च, p.1758). Where the second sign sits as a line of its own just below the word, `merge_lone_marks` in `tools/parse_book.py` joins it to that word (pp. 591, 1342, 1407, 1742, 2284). 62 verses and one footnote (the root शॄ, p.340) changed; each was checked to be a form with ॄ, and pp. 591, 1342, 1742, 1758 and 2284 were checked on the page.
- **1.5.8** (p.81): the text layer has a stray e-sign; the page reads मुक्तपुष्पावकीर्णेन.
- **1.46 closing line** (p.201): the page reads षट्चत्वारिंशः; the text layer gives the anusvara after the श.
- **6.68.19** (p.1742): the text layer has a stray space inside भ्रातॄन्.

These are in `SA_TEXT_FIX` in `tools/parse_book.py`.

## English letters fixed after the line trace and letter check (2026-12-12)

- The book's font prints the dot above (ṁ, as in Siṁhikā, Saṁhitā, OṀ) with its own glyphs. They were being read as the dot below (ṃ). They now read ṁ and Ṁ, as printed (checked on pp. 75, 248 and 1776; the dot-below ṃ, as in Vidyuddaṃṣṭra, is a different glyph and stays ṃ).
- A capital with a dot below (Ṭ in Ṭiṭṭibha, p. 498) was printed as a mark followed by the letter; it now reads Ṭ. Two stray copies of that mark (pp. 1899, 2281) are dropped.
- The heading "END OF KIṢKINDHĀKĀṆḌA" on p. 1168 had been taken in as a footnote to canto 67; it is no longer shown as a note.

## Sanskrit words inside the English translation (2026-12-12)

On 13 pages (139, 197, 201, 262, 343, 488, 614, 650, 1477, 1483, 2024, 2052, 2231) the translation prints a Sanskrit word inside an English sentence, for example “vocational pursuits or वार्ता” on p. 650. The PDF keeps those 27 words as separate pieces of the Sanskrit font, so they had dropped out of the English and been shown as a stray note. They are now put back in their place in the sentence, at the position the PDF's own letter spacing gives (`tools/find_inline_gaps.py`, `tools/inline_gaps.json`).

Two of those places had the English word that the book prints between two Sanskrit words moved to after them: p.139 now reads “(सरसो यौति or याति) and hallowed” and p.2024 “formula—प्रभुशक्ति, उत्साहशक्ति and मन्त्रशक्ति or the three Vedas)”, as printed (EN_TEXT_FIX). A search of every English block for the same pattern found no others; मन्त्रनाशक्ति on p.650 is printed so and kept.

## Audit passes (2026-12-12)

`tools/audit.py` looks for content gaps, verse numbers or daṇḍas leaking into the wrong text, rare characters and duplicates. Every finding was checked against the page image:

- **Line-end hyphens before a capital** (19 places, for example "Self-Knowledge" p. 248, "Commander-in-Chief" p. 1671, "Time-Spirit" pp. 898, 918, 969, 1573, 1738, "3-Chandas" p. 107): the page breaks the line after the hyphen, and a space had been put in ("Self- Knowledge"). The space is taken out, as printed. Two footnotes on pp. 303 and 340 had the same fault. `join_en` in `tools/parse_book.py` now joins these without a space.
- **7.33.14** (p. 2130): a loose accent mark printed above "whose" in the last line had been read as a backtick at the end of the verse. It is dropped.
- Left as printed: the same Sanskrit verse at 3.4.12 and 3.4.26 (pp. 722 and 723 both print it); "weeping/and" in a footnote (p. 1303); "Vidyuddaṃṣṭra" with the dot below (p. 1776); English sentences that run on from one verse's block into the next (3.59.7–8, 7.45.7–13), which the book sets that way.

## Page-by-page proofread, Bālakāṇḍa (2026-12-12)

The page-by-page proofread of the Sanskrit against the page images has covered every page of Bālakāṇḍa through Uttarakāṇḍa, pp. 59–2303 (see the sections below). The open items listed at the end of this file are still to be checked. Findings:

- **Quote marks in the Sanskrit font** (pp. 89, 105, 209, 1163 and 1923 checked): the Sanskrit font prints its two quote characters as single quotes, ‘…’. They had been read as double quotes. Every Sanskrit quotation in a footnote or inside the English now reads with single quotes, as printed; ‘‘चतुश्शता … ’’ on p. 89 is printed with two of them.
- **Dotted ellipses in two footnote quotations** (p. 105 “निधाय ...... दृषद्भिरभिहन्यात्”, p. 209 “मधुपर्कः ........... ॥”): the dots are set slightly above the line and had been dropped. `page_notes` in `tools/parse_book.py` now puts them back in place, and the Sanskrit, Hindi and Kannada drafts of the two notes carry them too.
- Left as printed: अङ्गलीयक (p. 75), निविष्ट (p. 81), ब्राह्मणाञ्छ्रत (p. 91), विचिन्त्यच (p. 96), प्रतिगृह्यं च (p. 97), तातप्यमानस्य (p. 99), and the spacing in यज्ञ भूमिर्विधीयताम् (p. 89).

- p.149, 1.28.6: the print sets a word space between महानाभौ and दुन्दुनाभस्वनाभकौ that the PDF text layer lacks; restored (SA_TEXT_FIX).
- Left as printed (pp. 112-157): एतच्छ्रत्वा p112, देवान्सगन्धर्वान् p113, राजार्षिशब्देन p125, जगद् सर्वं p131, समरूद्गणम् p136, पश्चादर्कुर्वन् p137, कौसिकस्येति p143, ववनमब्रवीत् p145, दद्मि p147.
- p.163, note to 1.33: the half ग् glyph followed by the र-stroke had been decoded as ग्रय; it is ग्र्य as printed (ऐकाग्र्यं). `tools/decode_sanskrit.py` now keeps a half glyph half before the र-stroke; the Sanskrit, Hindi and Kannada drafts of that note are corrected too.
- Left as printed (pp. 158-181): तुटोऽभवद् p163, गन्धर्वो p164, शुभजलोगाधः p167, रुद्रायाप्रतिरूपायं p169, सर्वं पर्वतसंनद्ध p174, पुत्रोंऽशुमान् p177, सतानतः p180.
- p.184, note to 1.41: the text layer puts a full stop after the danda at the end of two lines of the quoted Smṛti verse; the page prints none. `page_notes` drops it, and the Sanskrit, Hindi and Kannada drafts of the note are corrected too.
- Left as printed (pp. 182-201): पुत्रसहस्राणिं p182, एवमुक्तोंऽशुमान् p183, सुपर्णमनिलोपम् p184, सोंऽशुमान p185, स च प्रजाः p187, चाभाष्यलोककृत् p188, गङ्गावतरमुत्तमम् p189, जह्रुं p190 (the ह्र glyph, unlike जह्नु in 1.43.34-35), कृत्वाच and ममन्थू p196, मध्यं दिनेश्वरे p200.
- Left as printed (pp. 202-240): खङ्गतूण p203, सपिर्जलं (footnote) p209, एवमुक्त स्तथा p215, हुंभारवोत्सृष्टाः p220, भग्नद्रंष्ट्र p221, चित्यमाल्यांगरागश्च p229, संजह्रुस्ताः p233 (the ह्र glyph).
- p.241, 1.62.25: a virama set before the र-stroke had been decoded as ग्रय; it is ग्र्य as printed (वाग्भिरग्र्याभिः). `tools/decode_sanskrit.py` now treats a virama before the र-stroke like a half glyph. A decode of every Sanskrit line in the book with the old and new decoder differs on this one line only.
- Left as printed (pp. 241-282): इन्द्रियैरजितै p246, the colophon षट्षष्ठितमः p252, the colophon सप्तषष्टितमःसर्गः without a space p254, नाम जायत and पुत्रेप्सुं p261, नन्दिवर्धसुतः p263, बह्नेरिवार्चिषः p269, जामदग्न्येयं p272, जामदग्नयोऽसौ p278; in the p.277 footnote the text layer has no space after the danda in सह।जग्राह, and the print's gap there is narrow, so it is left as is.

## Page-by-page proofread, Ayodhyākāṇḍa

All pages checked, pp. 283–714 (14 fixes). Findings:

- p.291, 2.2.27, and p.303, 2.4.44: the print sets a word space the PDF text layer lacks (तान् शृणु, राज्यफलानि च); so does p.368, 2.20.18 (कृसरं तथा), and p.482, 2.52.11 (बध्वा च धन्विनौ), a tightly set line the gap search below missed; restored (SA_TEXT_FIX).
- p.598, 2.85.13: the text layer sets the reph of कीर्ति before the long i (र्कीति); restored as printed, कीर्तिर्लोकाननु (SA_TEXT_FIX).
- p.614, 2.91.11 (English): the comma the print sets after the inline Sanskrit द्विः परिमृज्य is missing from the text layer; restored (EN_TEXT_FIX).
- p.650 footnotes 2 and 3: the print sets word spaces the text layer lacks (परेभ्यो राजवल्लभात्, मानी चाप्यवमानितः); restored (NOTE_TEXT_FIX). A search of every page for the same gap in footnote-size Sanskrit found no other case (one more gap, p.87, sits before a danda, where the print has no word space).
- p.670: the full stop that ends the footnote is set in the text size, so the site had moved it to the start of the English of 2.106.20 and left the footnote without it; such a stop on a footnote row is now read as part of the footnote. A search of every page found no other case.
- p.415, 2.32.22: the print sets the anunāsika sign (ँ) over the ligature ल्ल, as in सर्वाँल्लक्ष्मण, and the text layer files it after the ligature (सर्वाल्लँक्ष्मण), a difference missed in the first pass through these pages. A search of every page found five more (p.726, 3.5.33; p.730, 3.7.11; p.979, 4.12.41; p.1963, 6.117.23; p.1994, 6.126.48); each was checked against its page image and restored in the spelling the rest of the data uses (SA_TEXT_FIX).
- The Kannada-script and IAST copies of the Sanskrit (data/kn, data/iast) are now rebuilt from data/sa after every fix, so the earlier word-space and danda fixes reach them too.
- A search of the character positions on every page for wide gaps inside a Sanskrit line, where the data has no space, found 17 more verses whose print sets a word space the text layer lacks; each was checked against its page image and restored (SA_TEXT_FIX): 2.91.66 p619, 5.1.159 p1206, 5.2.41 p1214, 5.12.9 p1251, 5.17.12 p1271, 5.30.13 p1311, 5.51.37 p1392, 5.65.16 p1450, 6.22.66 p1537, 6.34.11 p1580, 6.35.24 p1584 (two spaces), 6.50.38 p1642, 6.66.21 p1720, 7.18.10 p2070, 7.25.48 p2097, 7.80.16 p2244, 7.88.20 p2259. This search covers word spaces only and is not a proofread of those pages; धिङ्मन्निमित्तोऽयं (p1863) is one word in print and is left as is.
- p.353, 2.16.2: the danda at the end of the verse's first line sits at the column's right edge, and the text layer filed it in the next column, so 2.16.2 lacked it and 2.16.6 opened with a stray danda. A search of every verse for the same pattern found two more (p.695, 2.114.2 and 2.114.6; p.715, 3.1.7 and 3.1.9); all three are corrected (SA_TEXT_FIX). The search also found 6.28.40 on p.1560 without that danda; the print has none there, so it is left as printed.
- p.371 and p.460 footnotes: the colon that introduces a Sanskrit quotation is set in the Sanskrit font and the text layer decodes it as a visarga ("years ः एकादशे"); restored to a colon as printed.
- p.489 footnote: an English line runs on past the gap left for a Sanskrit quotation on the same row, so the site showed "compound will have to be split up as ‘सुराघटसहस्रेण’ ‘सुरेषु …’"; the line is now split at that gap, giving the printed order "compound ‘सुराघटसहस्रेण’ will have to be split up as ‘सुरेषु …’", and the stray space before the full stop after a closing quote is gone.
- p.496 footnote: the reverse case, a Sanskrit run whose text layer spans an English phrase set in its gap, so the site showed "‘‘वृक्षाः’’ वृक्षश्च वृक्षश्च वृक्षश्च) (which is split up as ."; the Sanskrit is now split where a quotation or gloss ends, giving the printed "‘‘वृक्षाः’’ (which is split up as वृक्षश्च वृक्षश्च वृक्षश्च)." A rebuild of every kāṇḍa moved glosses back into their printed places in four more footnotes, each checked against its page image: p.647 (16)–(17), p.1132 (both lists), p.1163, p.1336. A further change, for a Sanskrit run whose text layer spans several English phrases and for English lines whose gap for the Sanskrit is set as "( )", put the remaining glosses back in the printed order on pp.503, 647 (8)–(10), 1021 and 1705, each checked against its page image. A search for footnote lines whose text overlaps on the same row found no other pages.
- Left as printed (pp. 283-490): कथयन्नास्त p284, ह्यस्त p287, क्षिप्रममर्षितः p310, कैकयी p317, कुब्जाः वक्राः p320, सत्यवाक्शुचिः without a space p327, वरःप्रकृतश्च p383, मनसा प्यन्यं and पथ्यंचरामात्थ p406, प्रीती p427, तदाऽऽतश्च (no reph) p450, सुमनसःकन्या p454, पौरस्त्रियोभर्तॄन् p469.

## Page-by-page proofread, Araṇyakāṇḍa

All pages checked, pp. 715–928 (3 fixes: p.726 3.5.33, listed under Ayodhyākāṇḍa above, and the two below).

- p.866, 3.55.23: the text layer has the i-sign glyph directly followed by the anusvara glyph, and the decoder placed the anusvara before the consonant (बुंद्धि for बुद्धिं, accusative after कृथा). A search of every page's text layer for the same glyph pair found six more (p.941, 4.2.18; p.942, 4.2.28; p.1019, 4.24.27 शरचापपाणिं; p.2060, 7.15.26 ऋद्धिं; p.2071, 7.18.26 पक्षिंस्तवास्मि; p.2099, 7.26.21 सिद्धिं). The anusvara is restored after the i-sign, as the publisher's text layer has it and as the accusative (or, at 7.18.26, the sandhi of पक्षिन् + तव) requires (SA_TEXT_FIX). On the page images, viewed at 800 dpi, no separate dot can be seen in any of the seven: the anusvara glyph falls on the arc of the i-sign and merges with it. So the visible print reads बुद्धि and the text layer reads बुद्धिं; the site follows the text layer. The first version of this note said the dot was visible on p.866; that was wrong.
- p.922, 3.73.40: the text layer sets the verse number inside the closing double danda (॥॥४० for ॥४०॥), which left a doubled ॥॥ at the end of the verse. The only case in the book (SA_TEXT_FIX).
- p.928: the canto 75 colophon prints श्रीमद्रामायाणे; kept as printed (Read as printed).

## Page-by-page proofread, Kiṣkindhākāṇḍa

Checked: pp. 929–1168, the whole kāṇḍa (no new differences; the fixes at p.941, p.942 and p.1019 are listed under Araṇyakāṇḍa above, and p.979 4.12.41 under Ayodhyākāṇḍa). Printed forms kept as they stand: सुग्रीवचनात् (4.7.16), र्भातरं (4.9.19), विकान्तं (4.10.22), जम्मुः (4.13.28), सद्भी (4.17.38), वसुधायं (4.26.21), दृतं (4.28.39), ततश्चञ्चूर्य (4.30.14), परंतपः (4.30.68), अतोनिमित्तं (4.32.8), उत्पतन्तमनूत्पेतू (4.34.4), विषेवसे (4.34.19), ब्रूवाणं (4.35.1), बहुसास्रैर्वानराणां (4.39.18), आब्रवन्तीमवन्तीं (4.41.10), हरिणां (4.44.16), विचिंत्य (4.57.16), तुल्य पृथ्वीप्रमाणेन (4.61.13), हनूमन्हरिराजस्य (4.66.3), प्वलमानः (4.67.22). Colophons as printed: श्रीमद्रामायाणे (canto 58, p.1145), श्रीमद्राणायणे (canto 60, p.1150). Footnote verse quote on p.1132 prints शरणागतवात्सल्यममर्षंत्वमचापलम्; kept.

## Page-by-page proofread, Sundarakāṇḍa

Checked: pp. 1169–1459, the whole kāṇḍa (pp. 1169–1190 are the second volume's front matter, outside the site text; the kāṇḍa text starts at p.1191). No new differences in the verses: where the text layer lacked a word space, as in जाम्बवानंगदश्च सः (5.12.9) and तिर्यङ्नासा अनासिकाः (5.17.12), the data already had it from the spacing pass. Printed forms kept as they stand: लंका with anusvara (5.1.40–43), अभिध्नंस्तु (5.1.69), क्रोधर्मूच्छितः (5.3.40), महार्हमुक्तामणि भूषितान्तम् (5.4.30), परर्घ्यास्तरणोपेतां (5.9.27), नानावेषबिभूषितम् (5.9.33). Also kept as printed: अनुत्तमेनाघ्युषितः (5.29.3, the same घ्य glyph as परार्घ्य on the line above). Colophons as printed: सर्ग without visarga (canto 15, p.1267), वाल्मीये (canto 33, p.1320). Footnotes as printed: शतघ्नौ and महतो (p.1212), चतुर्द्रारं and नन्द्यावर्ताह्नयं (p.1221), दक्षोसृजत्तथा without avagraha (p.1380). Also as printed: लङ्कापुर पर्वताग्रे as two words (5.54.31), किंस्विद्वीर्य (5.58.72), हनुमत्प्रधानान्- with its line-end hyphen (5.63.32), सोऽभवद्हृष्टमानसः (5.64.39), जनयति व्यथा (5.67.4), दुखाद् (5.68.6).

One fix from the proofread so far: the physiognomy footnote under 5.35 (pp.1326–1327) is set in two columns, and the site had run each row's left and right halves together, so item 13's second and third lines sat inside item 6 and the list numbers came out as Devanagari digits where the book prints 1., 2. … 15. The footnote now reads the left column and then the right, keeps the numbers as printed, and gives the lead-in "We have read in the Bālakāṇḍa—" its own line before item 15 (tools/parse_book.py NOTE_TWO_COL; tools/export_data.py merge_notes).

## Page-by-page proofread, Yuddhakāṇḍa

Checked: pp. 1460–2011, the whole kāṇḍa. Starred footnotes now sit under the canto whose line carries the star, where a page holds the end of one canto and the start of the next (nine notes moved, each checked against its page). Fixes from the proofread:

- 6.49.9 (p.1636): the print reads विना ९॥, without the first double danda; the verse now ends विना॥ like every other verse.
- p.1705 (canto 63): the book sets the dagger and double dagger in Helvetica, outside the text font, so the site had run the three footnotes (*, †, ‡) together as one and dropped the two marks from the English of 6.63.7 and 6.63.9. The marks are back in both places and the footnotes are three, as printed (tools/parse_book.py kind and EN_TEXT_FIX; tools/export_data.py MARK).
- p.1735 (footnote under 6.67): the text layer drops the ā sign of निशाचर, which the page prints; restored (NOTE_TEXT_FIX).
- 6.70.17 (p.1753): the page prints a word space in देवान्तको बली that the text layer lacks; restored (SA_TEXT_FIX).
- 6.101.36 (p.1899): the page prints a word space in महद् भवेत् that the text layer lacks; restored (SA_TEXT_FIX).

Left as printed, open: 6.36.20 (p.1587) is the last line on its page and lacks the virama of यद् and the u-signs of गुल्मे and बहुभिः in both the text layer and the page image.

## Page-by-page proofread, Uttarakāṇḍa

Checked: every page, pp. 2012–2303 (cantos 1–111, with the interpolated cantos 59a and 59b). The Sanskrit verses, canto headings, colophons and footnotes were compared against the page images. Findings:

- 7.76.45 (p.2237): the page prints a word space in स प्रजाः that the text layer lacks; restored (SA_TEXT_FIX).

Printed forms kept as they stand, each checked on a close crop: रथोष्ट्रश्च (7.6.48, p.2030), प्रीतिधर्मश्चैवानुपालितः (7.11.25, p.2048), अन्वेष्वपि (7.18.6, p.2070), प्रव्यथिताः लोकाः (7.28.15, p.2108), हितवत्संनिभं (7.31.18, p.2120), शिवमित्यब्रवीद्हृष्टो (7.46.19, p.2169).

Misprints kept as printed, since the data follows the page:
- The English heading on p.2168 reads "Canto LVI" for canto 46, and the one on p.2262 reads "Canto LXXXX" for canto 90.
- The English of 7.38.17 (p.2151) prints an asterisk after "coronation" with no footnote on the page.
- The English of 7.88.6 (p.2258) prints "The feminine bea She…chesters", and that of 7.88.17 (p.2259) prints "faminine".

## Footnotes checked for the canto they are filed under

All 238 footnotes were checked to sit within the pages of the canto they are filed under. The 22 that fall on a page shared by two cantos were each matched to the line that carries their mark. Two were filed under the wrong canto and are moved:

- p.871: the note on the interpolated canto is marked on its heading, "An Interpolated Canto*", so it belongs to 3.56a, not 3.56. `parse_book.py` now attaches a starred note to a canto heading that carries the star.
- p.1220: the note on entering a city without passing through the gate glosses 5.4.1–2. The page prints no star in the text, so the note had gone to the end of canto 5.3. It is moved to 5.4 (NOTE_CANTO_FIX).

The numbered footnotes on pp. 286 and 503 were checked against their pages and match.

## What the page-by-page check covered

Every page from p.59 to p.2303 was compared against its page image for the Sanskrit verses, canto headings, colophons and footnotes. The English was read on the same pages, and the differences found are listed above; it was not compared word by word.

Kept as printed:
- 6.36.20 (p.1587): the foot line, noted above.
- Sanskrit quotations inside footnotes keep the wide word gaps of the justified print, including a space before a daṇḍa (for example p.1327); the site shows them as single spaces.

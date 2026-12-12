# Memory for whoever works on this next

- Source only: the Gita Press book in this repo. No outside text, no AI explanations. See SOURCE_RULE.md.
- The owner wants the work carried on kanda by kanda without stopping; reply only at milestones, blockers or choices that are his.
- The PDF text layer is reliable once decoded: the Sanskrit e-sign is the private-use character U+F8FF, which some extractors drop. Use tools/dump_pages.py (pdfminer, no layout analysis), not pdftotext or Drive text.
- Sanskrit lines keep the PDF's stream order, cut into runs at big jumps; English lines sort by x. Chars of size ≥ 11.9 are not special any more: lines that cross the gutter are marked col 2.
- Glyphs read from usage, not only shape: ƒ = य्, r = ह्म् (half), ‘ = े, K = ्य, A = ्न, # = प्त, % = त्न, µ = द्ब्र (once).
- English range markers use an em dash in the layer: "(19ó22)".
- Page images are not committed; render with pdftoppm from the PDF when checking.

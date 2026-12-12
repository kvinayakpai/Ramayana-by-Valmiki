# Playbook: Doing a Tatvajalam-style project with another text

Drawn from the `Bhagavadgita` repo (Tatva Jalam): its Agent Playbook, Technical Journey, FUTURE_AGENT_GUIDELINES, CH_PROOFREAD_FINDINGS and the archive plans. The repo's Agent Playbook covers the initial build; the correction and translation lessons below came later and are not in it.

## Plan

1. **Name one source of truth.** Pick one printed edition or commentary. Write the source-only rule into the repo before anything else: nothing is added from general knowledge, and no other commentator is brought in.
2. **Digitize from page images.** Legacy-font PDFs give garbled text, so read the page images, one page at a time. Keep the page images, `_state.txt` and `MEMORY.md` in the repo.
3. **Build the source-language file first.** One verse-keyed file per language. Check it against the pages before translating anything.
4. **Translate from the verified source file.** Do the other languages one chapter at a time, in small batches, and commit after each batch.
5. **Design the ontology after reading the whole commentary.** Keep only concepts that can be anchored to a specific verse. Tatva Jalam shrank from 112 concepts to 47 for this reason.
6. **Run the audit passes.** Content gaps, leaks between verses, stray characters, duplicates. Then a line-by-line proofread against the scans.
7. **Validate and ship.** Rebuild the bundle, run the checks, and confirm the file ends with `</html>` with balanced script tags.
8. **Get native review** before anything is called final, especially translations.

## Do

- Define "complete" as every language file matching the source, not only the source-language file.
- Keep printed spellings as printed. Log any override you make, with the date and your exact words (as done for ಋ / ಖು and 11.40).
- Check the page image before changing scripture text, and re-check at higher zoom before editing.
- Apply every fix across all language files, and check the other languages at the same verse keys.
- Scope each fix to one verse key, and re-read the file after each edit.
- Decode `\uXXXX` escapes before running any regex sweep.
- Work from a clean clone, not a cloud-synced folder.
- Keep the README and status files current.
- Under-claim completeness.

## Don't

- Don't use machine translation as the finished version. The first English file was machine output with broken grammar and had to be redone.
- Don't import another commentator, even to fill a gap.
- Don't leave placeholder notes where content is missing. That caused the 11.52–11.55 problem.
- Don't trust "it reads fine." The fabricated paragraphs at 11.26 and 12.6 read naturally and were found only by comparing against the page.
- Don't fix one language and assume the others match.
- Don't let the docs go stale. The README and status files still showed 112 concepts after the app moved to 47.

## Konkani

The Technical Journey doc records that an earlier Konkani attempt was removed because the "translations" were adapted Sanskrit or transliterated Kannada, not real Konkani. Before any bulk work, do a pilot of 10 to 20 verses and have a native speaker review it. Decide the dialect first, because Goan and Karnataka Saraswat conventions differ, especially in Kannada script.

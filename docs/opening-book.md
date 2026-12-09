# Opening book (frontend)

- Data: `frontend/src/opening/eco/eco-book.json`, 3865 named lines from
  [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) at commit
  `48a8c0e733facfdc9a3723fe882e51ec28014074` (fetched 2026-12-09).
- License: **CC0-1.0** (Creative Commons Zero v1.0 Universal, public domain dedication), per
  `COPYING.txt` in that repository and GitHub's license API. No attribution is required; we keep
  this note and `frontend/src/opening/eco/NOTICE.md` for provenance.
- Chinese family names, descriptions and plans in `frontend/src/opening/eco/families.ts` are our own text.
- Rebuild: put `a.tsv` … `e.tsv` in a directory, then in `frontend/` run
  `npx vite-node scripts/build-eco-book.ts -- <dir> <commit-sha>`. Every SAN move must resolve to
  exactly one legal move in the app's own move generator, or the build fails.
- Code: `frontend/src/opening/book.ts` (`traceOpening`), `frontend/src/opening/eco/matcher.ts`
  (position index, lazy `loadOpeningBook()`), `frontend/src/chess/epd.ts` (normalized position key).
- Tests replay every line (`ecoBook.test.ts`) and check every move sequence quoted in the family
  notes against the book (`book.test.ts`).

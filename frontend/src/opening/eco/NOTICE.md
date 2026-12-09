# eco-book.json: source and license

- Source: lichess-org/chess-openings, https://github.com/lichess-org/chess-openings
- Commit: 48a8c0e733facfdc9a3723fe882e51ec28014074 (fetched 2026-12-09, files a.tsv to e.tsv)
- License: CC0-1.0 (Creative Commons Zero v1.0 Universal, public domain dedication), per
  `COPYING.txt` in that repository and the GitHub license API (`spdx_id: CC0-1.0`).
  No attribution is required; we keep this note for provenance.
- Transform: `frontend/scripts/build-eco-book.ts` resolves every SAN move through this app's legal
  move generator (exactly one legal match or the build fails) and stores the lines as UCI.
  3865 lines, 3865 distinct final positions. `ecoBook.test.ts` replays every line again.
- Chinese family names and notes in `families.ts` are our own text, not part of the dataset.

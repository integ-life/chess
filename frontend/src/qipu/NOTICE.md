# Library classic games: sources and licences

Checked 2026-12-09 (batch E). Data: `classics.ts` (31 games), `studies.ts` (2 learning lines).

## Licence basis
- **Game scores** (the move lists) are historical facts. Every game was played and first published in
  1930 or earlier, so the scores are in the public domain (US: published before 1931). No copyrightable
  text is taken from any source.
- **Commentary** (summaries, move notes, score notes; English and Chinese) is our own text. Nothing is
  copied from books, Wikipedia (CC BY-SA), chessgames.com, Chess.com or other sites.
- **Opening names and ECO codes** come from lichess-org/chess-openings, CC0-1.0 (see `../opening/eco/NOTICE.md`).
- **Not used:** Lichess broadcast games (CC BY-SA 4.0, share-alike), and any annotated database.
- The xiangqi catalogue (`catalog-data.json`, `catalog.ts`) is no longer imported by the app.

## How scores were checked
Each score was compared token by token (ignoring +/#) across the sources below; the chosen score is the
one the sources agree on, and `classics.test.ts` replays it through the app's move generator (canonical
SAN including +/#, final checkmate where the score ends in mate, result, ECO against the book, and each
note's move anchor).

Sources used only for cross-checking facts:
- PGN Mentor player files (pgnmentor.com/players/*.zip).
- Wikipedia articles' move lists: Immortal Game, Evergreen Game, Opera Game, Légal Trap, Immortal Draw,
  McDonnell–La Bourdonnais match 4 game 16, Lasker versus Bauer (1889), Rotlewi versus Rubinstein,
  Levitsky versus Marshall, Edward Lasker.
- PGN files in public GitHub repositories (classic-game collections such as teapot-chess/Alnasl
  `classics.pgn`, jcarolus/android-chess `great-games.pgn`, francescobianco/pragma-chess,
  frankkopp classics, xiaolai/checkmate, codewithpom/chesscode, JWHer, ivan-veselovsky, DHTMLGoodies
  `greatgames.pgn`, arlegotin anthology, BritBase Hastings 1922). These often derive from one another, so
  they count as corroboration, not as independent primary sources.

## Known disagreements
- **Lasker–Thomas, London 1912:** final move **18.Kd2#**. Some books print 18.O-O-O# (also mate).
  Sources: Edward Winter, "Chaos in a Miniature" (chesshistory.com/winter/extra/laskerthomas.html), which
  gives the earliest published score (Deutsches Wochenschach, 8 December 1912, p. 440) and quotes Edward
  Lasker's own account in Chess Life, June 1962 ("I played K-Q2"); and Wikipedia's Edward Lasker
  article; plus 7 GitHub PGN files. The opening order varies by source; we use Winter's version 4.
- **Lasker–Bauer 1889:** 6.Nc3 Bb7 7.Nf3 (Wikipedia, 2 PGN files) vs 6.Nf3 Bb7 7.Nc3 (PGN Mentor); same position.
- **Levitsky–Marshall 1912:** 1.d4 e6 2.e4 (Wikipedia, 4 PGN files) vs 1.e4 e6 2.d4 (PGN Mentor); same position.
- **Réti–Alekhine 1925:** one copy stops at 40...Nd4; PGN Mentor and two others continue to 42...Bd5.
- **Légal 1750:** a traditional score known only from later retellings.
- Weakest corroboration (two or three GitHub copies, or PGN Mentor plus one): Hoffmann–Petrov 1844,
  Schulten–Morphy 1857, Steinitz–Mongredien 1862, Chigorin–Steinitz 1892, Lasker–Napier 1904,
  Bernstein–Capablanca 1914, Rubinstein–Vidmar 1918, Alekhine–Nimzowitsch 1930.

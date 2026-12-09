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
Each score was compared move by move with at least two published copies (ignoring +/#) across the sources below; the chosen score is the
one the sources agree on, and `classics.test.ts` replays it through the app's move generator (canonical
SAN including +/#, final checkmate where the score ends in mate, result, ECO against the book, and each
note's move anchor).

Sources used only for cross-checking facts. They are not themselves CC0 or public domain (PGN Mentor and the
GitHub repositories carry their own terms; Wikipedia is CC BY-SA); we ship only the move lists, which are facts,
and none of their text, annotations or files:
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
- **Lasker–Thomas, London 1912:** final move **18.Kd2#** (some books print 18.O-O-O#, also mate).
  Two sources that do not copy each other:
  1. Edward Lasker, "Fifty Years Ago", *Chess Life*, June 1962, pp. 126–127 (USCF scan
     uscf1-nyc1.aodhosting.com/CL-AND-CR-ALL/CL-ALL/1962/1962_06.pdf, read directly): his own score
     1.P-Q4 P-KB4 2.N-KB3 P-K3 3.N-B3 N-KB3 4.B-N5 B-K2 5.BxN BxB 6.P-K4 PxP 7.NxP P-QN3 8.B-Q3 B-N2
     9.N-K5 O-O 10.Q-R5 Q-K2 11.QxPch KxQ 12.NxB dbl ch K-R3 13.N(5)-N4ch K-N4 14.P-R4ch K-B5
     15.P-N3ch K-B6 16.B-K2ch K-N7 17.R-R2ch K-N8 18.K-Q2 mate, and "Instead of checkmating with K-Q2 I
     could have done it by castling … I played K-Q2".
  2. Edward Winter, "Chaos in a Miniature" (chesshistory.com/winter/extra/laskerthomas.html), which
     reproduces the earliest published score (Deutsches Wochenschach, 8 December 1912, p. 440): same
     moves from move 10, ending 18 Kd2 mate. Wikipedia's Edward Lasker article follows Winter, so it is
     not counted separately; 7 GitHub PGN files agree as well.
  Lasker's 1962 order of moves 1–9 differs from the 1912 order; both reach the same position after
  9...O-O (checked with the app's move generator). We use the 1912 order.
- **Lasker–Bauer 1889:** 6.Nc3 Bb7 7.Nf3 (Wikipedia, 2 PGN files) vs 6.Nf3 Bb7 7.Nc3 (PGN Mentor); same position.
- **Levitsky–Marshall 1912:** 1.d4 e6 2.e4 (Wikipedia, 4 PGN files) vs 1.e4 e6 2.d4 (PGN Mentor); same position.
- **Réti–Alekhine 1925:** one copy stops at 40...Nd4; PGN Mentor and two others continue to 42...Bd5.
- **Légal 1750:** a traditional score known only from later retellings.
- Weakest corroboration (only GitHub copies that may share one origin, or PGN Mentor plus one copy): Hoffmann–Petrov 1844,
  Schulten–Morphy 1857, Steinitz–Mongredien 1862, Chigorin–Steinitz 1892, Lasker–Napier 1904,
  Bernstein–Capablanca 1914, Rubinstein–Vidmar 1918, Alekhine–Nimzowitsch 1930.

// Classic games for the Library "Resources" tab: historical chess games played (and first published)
// no later than 1930, whose move lists are public-domain historical fact. The summaries and move notes
// are our own text, written for this app; nothing is copied from books, Wikipedia or game databases.
// Each score was compared with at least two published copies (see `sources` and qipu/NOTICE.md);
// classics.test.ts replays every game through the app's own move generator.
import type { LocalizedText } from './format'

export type ClassicEra = 'romantic' | 'classical' | 'modern'

export interface ClassicNote extends LocalizedText {
  /** scoresheet anchor, e.g. "17.Rd8#" (White) or "16...Nxb8" (Black); the test checks the SAN */
  at: string
}

export interface ClassicGame {
  id: string
  white: LocalizedText
  black: LocalizedText
  /** popular name of the game, if it has one */
  nickname?: LocalizedText
  event: LocalizedText
  year: number
  era: ClassicEra
  result: '1-0' | '0-1' | '1/2-1/2'
  /** ECO code of the deepest named book position (lichess chess-openings, CC0); tested against the book */
  eco: string
  /** SAN movetext with move numbers */
  pgn: string
  summary: LocalizedText
  notes: ClassicNote[]
  /** where the score was checked; a score note explains known disagreements */
  sources: string[]
  scoreNote?: LocalizedText
}

const P = {
  legal: { en: 'Légal', zh: '勒加尔' },
  saintBrie: { en: 'Saint Brie', zh: '圣布里' },
  mcdonnell: { en: 'Alexander McDonnell', zh: '麦克唐奈' },
  laBourdonnais: { en: 'Louis-Charles de La Bourdonnais', zh: '拉布尔多内' },
  hoffmann: { en: 'Alexander Hoffmann', zh: '霍夫曼' },
  petrov: { en: 'Alexander Petrov', zh: '彼得罗夫' },
  anderssen: { en: 'Adolf Anderssen', zh: '安德森' },
  kieseritzky: { en: 'Lionel Kieseritzky', zh: '基泽利茨基' },
  dufresne: { en: 'Jean Dufresne', zh: '杜弗雷纳' },
  paulsen: { en: 'Louis Paulsen', zh: '保尔森' },
  morphy: { en: 'Paul Morphy', zh: '莫菲' },
  schulten: { en: 'John Schulten', zh: '舒尔滕' },
  dukeCount: { en: 'Duke of Brunswick and Count Isouard', zh: '不伦瑞克公爵与伊苏阿尔伯爵' },
  steinitz: { en: 'Wilhelm Steinitz', zh: '斯坦尼茨' },
  mongredien: { en: 'Augustus Mongredien', zh: '蒙格雷迪安' },
  hamppe: { en: 'Carl Hamppe', zh: '汉佩' },
  meitner: { en: 'Philipp Meitner', zh: '迈特纳' },
  zukertort: { en: 'Johannes Zukertort', zh: '楚克尔托特' },
  blackburne: { en: 'Joseph Henry Blackburne', zh: '布莱克本' },
  emLasker: { en: 'Emanuel Lasker', zh: '伊曼纽尔·拉斯克' },
  bauer: { en: 'Johann Bauer', zh: '鲍尔' },
  chigorin: { en: 'Mikhail Chigorin', zh: '齐戈林' },
  bardeleben: { en: 'Curt von Bardeleben', zh: '冯·巴德勒本' },
  pillsbury: { en: 'Harry Nelson Pillsbury', zh: '皮尔斯伯里' },
  tarrasch: { en: 'Siegbert Tarrasch', zh: '塔拉什' },
  napier: { en: 'William Napier', zh: '内皮尔' },
  rotlewi: { en: 'Georg Rotlewi', zh: '罗特莱维' },
  rubinstein: { en: 'Akiba Rubinstein', zh: '鲁宾斯坦' },
  reti: { en: 'Richard Réti', zh: '列蒂' },
  tartakower: { en: 'Savielly Tartakower', zh: '塔塔科维尔' },
  levitsky: { en: 'Stepan Levitsky', zh: '列维茨基' },
  marshall: { en: 'Frank Marshall', zh: '马歇尔' },
  edLasker: { en: 'Edward Lasker', zh: '爱德华·拉斯克' },
  thomas: { en: 'George Alan Thomas', zh: '托马斯' },
  capablanca: { en: 'José Raúl Capablanca', zh: '卡帕布兰卡' },
  bernstein: { en: 'Ossip Bernstein', zh: '伯恩斯坦' },
  vidmar: { en: 'Milan Vidmar', zh: '维德马尔' },
  bogoljubow: { en: 'Efim Bogoljubow', zh: '博戈柳博夫' },
  alekhine: { en: 'Alexander Alekhine', zh: '阿廖欣' },
  saemisch: { en: 'Friedrich Sämisch', zh: '塞米施' },
  nimzowitsch: { en: 'Aron Nimzowitsch', zh: '尼姆佐维奇' },
  torre: { en: 'Carlos Torre', zh: '托雷' },
} satisfies Record<string, LocalizedText>

// Source labels (full references and licences in qipu/NOTICE.md).
const PGNMENTOR = 'PGN Mentor player file (pgnmentor.com)'
const GITHUB = (n: number) => `${n} separate PGN files on GitHub (see NOTICE.md)`
const WIKI = (article: string) => `Wikipedia, "${article}" (move list only)`

export const classicGames: ClassicGame[] = [
  {
    id: 'legal-1750',
    white: P.legal, black: P.saintBrie,
    event: { en: 'Paris (Café de la Régence)', zh: '巴黎（摄政咖啡馆）' }, year: 1750, era: 'romantic', result: '1-0', eco: 'C41',
    pgn: '1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#',
    summary: {
      en: 'The oldest game here and the model of Légal\'s mate. Black pins the knight to the queen, White simply steps out of the pin and offers the queen, and three minor pieces mate.',
      zh: '这里最古老的一局，也是“莱加尔杀”的原型。黑方用象把马牵制在后前面，白方干脆放弃后，三个轻子完成将杀。',
    },
    notes: [
      { at: '5.Nxe5', en: 'The knight was "pinned", but only to the queen. If Black takes the queen, the minor pieces mate.', zh: '这匹马看似被牵制，但身后只是后，不是王。黑方吃后的话，白方轻子就能将杀。' },
      { at: '7.Nd5#', en: 'Légal\'s mate: the bishop on f7 and the two knights cover every flight square.', zh: '莱加尔杀：f7 的象和两匹马封住了黑王所有的逃跑格。' },
    ],
    sources: [WIKI('Légal Trap'), GITHUB(1)],
    scoreNote: { en: 'Traditional score; the game is known only from later retellings.', zh: '传统记载的棋谱，这盘棋只见于后来的转述。' },
  },
  {
    id: 'mcdonnell-labourdonnais-1834',
    white: P.mcdonnell, black: P.laBourdonnais,
    event: { en: 'London, match 4, game 16', zh: '伦敦，第四次对抗赛第 16 局' }, year: 1834, era: 'romantic', result: '0-1', eco: 'B32',
    pgn: '1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 e5 5.Nxc6 bxc6 6.Bc4 Nf6 7.Bg5 Be7 8.Qe2 d5 9.Bxf6 Bxf6 10.Bb3 O-O 11.O-O a5 12.exd5 cxd5 13.Rd1 d4 14.c4 Qb6 15.Bc2 Bb7 16.Nd2 Rae8 17.Ne4 Bd8 18.c5 Qc6 19.f3 Be7 20.Rac1 f5 21.Qc4+ Kh8 22.Ba4 Qh6 23.Bxe8 fxe4 24.c6 exf3 25.Rc2 Qe3+ 26.Kh1 Bc8 27.Bd7 f2 28.Rf1 d3 29.Rc3 Bxd7 30.cxd7 e4 31.Qc8 Bd8 32.Qc4 Qe1 33.Rc1 d2 34.Qc5 Rg8 35.Rd1 e3 36.Qc3 Qxd1 37.Rxd1 e2',
    summary: {
      en: 'Behind in material, Black wins with a wall of centre pawns. The d-, e- and f-pawns march together until White cannot stop all three.',
      zh: '黑方子力落后，却靠中心的兵群取胜。d、e、f 三个兵并排推进，白方最终挡不住全部三个。',
    },
    notes: [
      { at: '23...fxe4', en: 'Black lets the rook on e8 go and takes the knight: the pawns are worth more than the rook.', zh: '黑方放掉 e8 的车，改吃马：这些兵比车更值钱。' },
      { at: '37...e2', en: 'Pawns on d2, e2 and f2: one of them will queen. White resigned.', zh: '黑兵已到 d2、e2、f2，总有一个能升变。白方认输。' },
    ],
    sources: [WIKI('McDonnell–La Bourdonnais, match 4, game 16'), GITHUB(2)],
  },
  {
    id: 'hoffmann-petrov-1844',
    white: P.hoffmann, black: P.petrov,
    nickname: { en: 'Petrov\'s Immortal', zh: '彼得罗夫的不朽之局' },
    event: { en: 'Warsaw', zh: '华沙' }, year: 1844, era: 'romantic', result: '0-1', eco: 'C54',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.e5 Ne4 7.Bd5 Nxf2 8.Kxf2 dxc3+ 9.Kg3 cxb2 10.Bxb2 Ne7 11.Ng5 Nxd5 12.Nxf7 O-O 13.Nxd8 Bf2+ 14.Kh3 d6+ 15.e6 Nf4+ 16.Kg4 Nxe6 17.Nxe6 Bxe6+ 18.Kg5 Rf5+ 19.Kg4 h5+ 20.Kh3 Rf3#',
    summary: {
      en: 'Black gives up the queen to keep the white king in the open, then hunts it with bishops, knight and rook until it is mated on h3.',
      zh: '黑方弃后，让白王一直暴露在外，然后用象、马、车追杀，最后在 h3 将死。',
    },
    notes: [
      { at: '12...O-O', en: 'Black castles and leaves the queen to be taken: the white king on g3 matters more.', zh: '黑方短易位，任由后被吃：g3 上的白王才是目标。' },
      { at: '20...Rf3#', en: 'The bishops and the rook close every square around the king.', zh: '双象和车封住了白王周围所有格子。' },
    ],
    sources: [GITHUB(3)],
  },
  {
    id: 'immortal-1851',
    white: P.anderssen, black: P.kieseritzky,
    nickname: { en: 'The Immortal Game', zh: '不朽之局' },
    event: { en: 'London (informal game)', zh: '伦敦（友谊对局）' }, year: 1851, era: 'romantic', result: '1-0', eco: 'C33',
    pgn: '1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#',
    summary: {
      en: 'The most famous attacking game of the romantic era. White gives away a bishop, both rooks and finally the queen, because Black\'s pieces are all far from their king.',
      zh: '浪漫主义时代最著名的进攻名局。白方先后送掉一个象、两个车，最后连后也送掉，因为黑方的子力都远离自己的王。',
    },
    notes: [
      { at: '18.Bd6', en: 'White ignores the attack on the rooks: the threat is a mate with the minor pieces.', zh: '白方不管自己的车：真正的威胁是用轻子将杀。' },
      { at: '22.Qf6+', en: 'The final sacrifice: the knight must take, and the bishop mates.', zh: '最后一次弃子：黑马只能吃后，白象随即将杀。' },
      { at: '23.Be7#', en: 'Two knights and a bishop mate while Black has a whole army on the queenside.', zh: '两马一象完成将杀，而黑方大批子力还停在后翼。' },
    ],
    sources: [PGNMENTOR, WIKI('Immortal Game'), GITHUB(6)],
  },
  {
    id: 'evergreen-1852',
    white: P.anderssen, black: P.dufresne,
    nickname: { en: 'The Evergreen Game', zh: '常青之局' },
    event: { en: 'Berlin (informal game)', zh: '柏林（友谊对局）' }, year: 1852, era: 'romantic', result: '1-0', eco: 'C52',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#',
    summary: {
      en: 'An Evans Gambit in which both kings are in danger. White gets there first with a queen sacrifice and a double check.',
      zh: '一局埃文斯弃兵，双方的王都有危险。白方靠弃后和双将抢先一步。',
    },
    notes: [
      { at: '19.Rad1', en: 'A quiet move in the middle of the attack: White lets Black take the knight on f3 and brings the last rook in.', zh: '进攻中的一步“闲着”：白方任由黑方吃 f3 的马，先把最后一个车调上来。' },
      { at: '21.Qxd7+', en: 'The queen sacrifice opens the d-file for the rook on d1.', zh: '弃后打开 d 线，让 d1 的车发挥作用。' },
      { at: '22.Bf5+', en: 'Double check from the rook and the bishop: the king must move.', zh: '车和象同时将军（双将），黑王只能走开。' },
    ],
    sources: [PGNMENTOR, WIKI('Evergreen Game'), GITHUB(8)],
  },
  {
    id: 'paulsen-morphy-1857',
    white: P.paulsen, black: P.morphy,
    event: { en: 'First American Chess Congress, New York', zh: '第一届美国国际象棋大会，纽约' }, year: 1857, era: 'romantic', result: '0-1', eco: 'C48',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bc5 5.O-O O-O 6.Nxe5 Re8 7.Nxc6 dxc6 8.Bc4 b5 9.Be2 Nxe4 10.Nxe4 Rxe4 11.Bf3 Re6 12.c3 Qd3 13.b4 Bb6 14.a4 bxa4 15.Qxa4 Bd7 16.Ra2 Rae8 17.Qa6 Qxf3 18.gxf3 Rg6+ 19.Kh1 Bh3 20.Rd1 Bg2+ 21.Kg1 Bxf3+ 22.Kf1 Bg2+ 23.Kg1 Bh3+ 24.Kh1 Bxf2 25.Qf1 Bxf1 26.Rxf1 Re2 27.Ra1 Rh6 28.d4 Be3',
    summary: {
      en: 'Morphy develops faster, plants his queen on d3 and then gives it up on f3 to open the white king. The bishops and rooks win back far more.',
      zh: '莫菲出子更快，把后插到 d3，然后在 f3 弃后，撕开白王的防线。双象和双车随后赢回的远不止一个后。',
    },
    notes: [
      { at: '17...Qxf3', en: 'The queen sacrifice: after 18.gxf3 the g-file is open and the king has no cover.', zh: '弃后：18.gxf3 之后 g 线打开，白王失去掩护。' },
      { at: '28...Be3', en: 'Black\'s extra material and active pieces decide the game. White resigned.', zh: '黑方多出的子力和活跃的棋子决定了胜负，白方认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(5)],
  },
  {
    id: 'schulten-morphy-1857',
    white: P.schulten, black: P.morphy,
    event: { en: 'New York (casual game)', zh: '纽约（非正式对局）' }, year: 1857, era: 'romantic', result: '0-1', eco: 'C31',
    pgn: '1.e4 e5 2.f4 d5 3.exd5 e4 4.Nc3 Nf6 5.d3 Bb4 6.Bd2 e3 7.Bxe3 O-O 8.Bd2 Bxc3 9.bxc3 Re8+ 10.Be2 Bg4 11.c4 c6 12.dxc6 Nxc6 13.Kf1 Rxe2 14.Nxe2 Nd4 15.Qb1 Bxe2+ 16.Kf2 Ng4+ 17.Kg1 Nf3+ 18.gxf3 Qd4+ 19.Kg2 Qf2+ 20.Kh3 Qxf3+ 21.Kh4 Nh6 22.Qg1 Nf5+ 23.Kg5 Qh5#',
    summary: {
      en: 'Morphy answers the King\'s Gambit with a counter-gambit, keeps the white king in the centre and drives it all the way to g5.',
      zh: '莫菲用反弃兵回应王翼弃兵，把白王拖在中央，然后一路把它赶到 g5。',
    },
    notes: [
      { at: '13...Rxe2', en: 'The rook sacrifice removes the last defender of the king.', zh: '弃车，除掉白王身边最后一个防守子。' },
      { at: '23...Qh5#', en: 'The king that never castled is mated in the middle of the board.', zh: '始终没能易位的白王在棋盘中间被将死。' },
    ],
    sources: [GITHUB(2)],
  },
  {
    id: 'opera-1858',
    white: P.morphy, black: P.dukeCount,
    nickname: { en: 'The Opera Game', zh: '歌剧院之局' },
    event: { en: 'Paris, during a performance at the opera', zh: '巴黎，歌剧演出期间' }, year: 1858, era: 'romantic', result: '1-0', eco: 'C41',
    pgn: '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#',
    summary: {
      en: 'The classic lesson in development. Morphy brings every piece out with tempo, opens lines against the uncastled king and mates with his last two pieces.',
      zh: '出子的经典教材。莫菲每走一步都带着先手出子，对着没有易位的黑王打开线路，最后只用剩下的两个子将杀。',
    },
    notes: [
      { at: '10.Nxb5', en: 'A knight sacrifice to open lines: Black\'s king is still in the centre.', zh: '弃马打开线路：黑王还停在中央。' },
      { at: '16.Qb8+', en: 'The queen is given up so that the rook can reach d8.', zh: '弃后，为车让出 d8。' },
      { at: '17.Rd8#', en: 'The rook mates, guarded by the bishop on g5.', zh: '车在 g5 象的保护下将杀。' },
    ],
    sources: [PGNMENTOR, WIKI('Opera Game'), GITHUB(7)],
  },
  {
    id: 'steinitz-mongredien-1862',
    white: P.steinitz, black: P.mongredien,
    event: { en: 'London tournament', zh: '伦敦锦标赛' }, year: 1862, era: 'romantic', result: '1-0', eco: 'B01',
    pgn: '1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd8 4.d4 e6 5.Nf3 Nf6 6.Bd3 Be7 7.O-O O-O 8.Be3 b6 9.Ne5 Bb7 10.f4 Nbd7 11.Qe2 Nd5 12.Nxd5 exd5 13.Rf3 f5 14.Rh3 g6 15.g4 fxg4 16.Rxh7 Nxe5 17.fxe5 Kxh7 18.Qxg4 Rg8 19.Qh5+ Kg7 20.Qh6+ Kf7 21.Qh7+ Ke6 22.Qh3+ Kf7 23.Rf1+ Ke8 24.Qe6 Rg7 25.Bg5 Qd7 26.Bxg6+ Rxg6 27.Qxg6+ Kd8 28.Rf8+ Qe8 29.Qxe8#',
    summary: {
      en: 'The young Steinitz, still an attacking player, swings a rook to h3 and sacrifices it on h7 to drag the king out.',
      zh: '年轻时的斯坦尼茨还是进攻型棋手。他把车调到 h3，在 h7 弃车，把黑王拖出来。',
    },
    notes: [
      { at: '16.Rxh7', en: 'The rook sacrifice strips the king of its pawn cover.', zh: '弃车，拆掉黑王前面的兵。' },
      { at: '29.Qxe8#', en: 'The rook on f8 and the queen finish the king hunt.', zh: 'f8 的车和后结束了这场追王。' },
    ],
    sources: [PGNMENTOR, GITHUB(1)],
  },
  {
    id: 'hamppe-meitner-1872',
    white: P.hamppe, black: P.meitner,
    nickname: { en: 'The Immortal Draw', zh: '不朽的和局' },
    event: { en: 'Vienna', zh: '维也纳' }, year: 1872, era: 'romantic', result: '1/2-1/2', eco: 'C25',
    pgn: '1.e4 e5 2.Nc3 Bc5 3.Na4 Bxf2+ 4.Kxf2 Qh4+ 5.Ke3 Qf4+ 6.Kd3 d5 7.Kc3 Qxe4 8.Kb3 Na6 9.a3 Qxa4+ 10.Kxa4 Nc5+ 11.Kb4 a5+ 12.Kxc5 Ne7 13.Bb5+ Kd8 14.Bc6 b6+ 15.Kb5 Nxc6 16.Kxc6 Bb7+ 17.Kb5 Ba6+ 18.Kc6 Bb7+',
    summary: {
      en: 'Black sacrifices bishop, queen and knight to lure the white king to c5. White is a queen up but cannot escape the checks: a draw by repetition.',
      zh: '黑方连弃象、后、马，把白王引到 c5。白方多一个后，却躲不开连续将军，以重复局面成和。',
    },
    notes: [
      { at: '9...Qxa4+', en: 'Black gives up the queen to pull the king forward again.', zh: '黑方弃后，再把白王往前拉一步。' },
      { at: '18...Bb7+', en: 'The bishop checks from a6 and b7 forever: perpetual check.', zh: '黑象在 a6 和 b7 之间不停将军：长将和棋。' },
    ],
    sources: [WIKI('Immortal Draw'), GITHUB(1)],
  },
  {
    id: 'zukertort-blackburne-1883',
    white: P.zukertort, black: P.blackburne,
    event: { en: 'London tournament', zh: '伦敦锦标赛' }, year: 1883, era: 'classical', result: '1-0', eco: 'A13',
    pgn: '1.c4 e6 2.e3 Nf6 3.Nf3 b6 4.Be2 Bb7 5.O-O d5 6.d4 Bd6 7.Nc3 O-O 8.b3 Nbd7 9.Bb2 Qe7 10.Nb5 Ne4 11.Nxd6 cxd6 12.Nd2 Ndf6 13.f3 Nxd2 14.Qxd2 dxc4 15.Bxc4 d5 16.Bd3 Rfc8 17.Rae1 Rc7 18.e4 Rac8 19.e5 Ne8 20.f4 g6 21.Re3 f5 22.exf6 Nxf6 23.f5 Ne4 24.Bxe4 dxe4 25.fxg6 Rc2 26.gxh7+ Kh8 27.d5+ e5 28.Qb4 R8c5 29.Rf8+ Kxh7 30.Qxe4+ Kg7 31.Bxe5+ Kxf8 32.Bg7+ Kg8 33.Qxe7',
    summary: {
      en: 'Zukertort lets Black win the c-file and goes for the king. His queen is offered on b4 and cannot be taken.',
      zh: '楚克尔托特任由黑方控制 c 线，全力攻王。他把后送到 b4，黑方却不能吃。',
    },
    notes: [
      { at: '28.Qb4', en: 'The queen stands on b4 en prise, but taking it allows a mating attack with the rook and bishop.', zh: '后放在 b4 任吃，但黑方一吃，白方的车和象就能发动杀王攻势。' },
      { at: '33.Qxe7', en: 'White has won the queen and the attack goes on. Black resigned.', zh: '白方吃掉黑后，攻势仍在继续，黑方认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(3)],
  },
  {
    id: 'lasker-bauer-1889',
    white: P.emLasker, black: P.bauer,
    event: { en: 'Amsterdam', zh: '阿姆斯特丹' }, year: 1889, era: 'classical', result: '1-0', eco: 'A03',
    pgn: '1.f4 d5 2.e3 Nf6 3.b3 e6 4.Bb2 Be7 5.Bd3 b6 6.Nc3 Bb7 7.Nf3 Nbd7 8.O-O O-O 9.Ne2 c5 10.Ng3 Qc7 11.Ne5 Nxe5 12.Bxe5 Qc6 13.Qe2 a6 14.Nh5 Nxh5 15.Bxh7+ Kxh7 16.Qxh5+ Kg8 17.Bxg7 Kxg7 18.Qg4+ Kh7 19.Rf3 e5 20.Rh3+ Qh6 21.Rxh6+ Kxh6 22.Qd7 Bf6 23.Qxb7 Kg7 24.Rf1 Rab8 25.Qd7 Rfd8 26.Qg4+ Kf8 27.fxe5 Bg7 28.e6 Rb7 29.Qg6 f6 30.Rxf6+ Bxf6 31.Qxf6+ Ke8 32.Qh8+ Ke7 33.Qg7+ Kxe6 34.Qxb7 Rd6 35.Qxa6 d4 36.exd4 cxd4 37.h4 d3 38.Qxd3',
    summary: {
      en: 'The first famous double bishop sacrifice: both bishops are given up on h7 and g7 to open the king, and the queen and rook collect the material back.',
      zh: '第一盘著名的“双象弃子”：白方在 h7 和 g7 连弃双象打开王翼，再用后和车把子力赢回来。',
    },
    notes: [
      { at: '15.Bxh7+', en: 'The first bishop sacrifice opens the h-file.', zh: '第一个弃象，打开 h 线。' },
      { at: '17.Bxg7', en: 'The second bishop: now the king has no pawns in front of it.', zh: '第二个弃象：黑王前面已经没有兵了。' },
      { at: '23.Qxb7', en: 'The queen fork on d7 wins the bishop back; White is now clearly ahead.', zh: 'd7 的后双击赢回一个象，白方明显占优。' },
    ],
    sources: [WIKI('Lasker versus Bauer, Amsterdam, 1889'), GITHUB(2), PGNMENTOR],
    scoreNote: { en: 'Some databases give 6.Nf3 Bb7 7.Nc3; it reaches the same position.', zh: '部分数据库记为 6.Nf3 Bb7 7.Nc3，走到的局面相同。' },
  },
  {
    id: 'chigorin-steinitz-1892',
    white: P.chigorin, black: P.steinitz,
    event: { en: 'World Championship, Havana, game 23', zh: '世界冠军赛，哈瓦那，第 23 局' }, year: 1892, era: 'classical', result: '0-1', eco: 'C34',
    pgn: '1.e4 e5 2.f4 exf4 3.Nf3 Nf6 4.e5 Nh5 5.Be2 g6 6.d4 Bg7 7.O-O d6 8.Nc3 O-O 9.Ne1 dxe5 10.Bxh5 gxh5 11.dxe5 Qxd1 12.Nxd1 Nc6 13.Bxf4 Bf5 14.Ne3 Be4 15.Nf3 Rfe8 16.Ng5 Bg6 17.Nd5 Bxe5 18.Nxc7 Bxc7 19.Bxc7 Rac8 20.Bg3 Nd4 21.c3 Ne2+ 22.Kf2 h4 23.Bd6 Nd4 24.cxd4 Rc2+ 25.Kg1 Ree2 26.Rae1 Rxg2+ 27.Kh1 Kg7 28.Re8 f5 29.Ne6+ Kf6 30.Re7 Rge2 31.d5 Rcd2 32.Bb4 Rxh2+',
    summary: {
      en: 'The game that decided a world title. Chigorin was winning, but with 32.Bb4 he missed the threat on h2 and was mated next move.',
      zh: '决定世界冠军归属的一局。齐戈林本已占优，但 32.Bb4 忽略了 h2 的威胁，下一步就被将杀。',
    },
    notes: [
      { at: '32.Bb4', en: 'A blunder in a won position: the h2 pawn needed protecting.', zh: '赢棋局面里的大漏着：h2 兵需要保护。' },
      { at: '32...Rxh2+', en: 'After 33.Kg1 Rdg2 is mate. Chigorin resigned, and Steinitz kept his title.', zh: '33.Kg1 之后 Rdg2 将杀。齐戈林认输，斯坦尼茨卫冕。' },
    ],
    sources: [PGNMENTOR, GITHUB(1)],
  },
  {
    id: 'steinitz-bardeleben-1895',
    white: P.steinitz, black: P.bardeleben,
    event: { en: 'Hastings', zh: '黑斯廷斯' }, year: 1895, era: 'classical', result: '1-0', eco: 'C54',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 d5 8.exd5 Nxd5 9.O-O Be6 10.Bg5 Be7 11.Bxd5 Bxd5 12.Nxd5 Qxd5 13.Bxe7 Nxe7 14.Re1 f6 15.Qe2 Qd7 16.Rac1 c6 17.d5 cxd5 18.Nd4 Kf7 19.Ne6 Rhc8 20.Qg4 g6 21.Ng5+ Ke8 22.Rxe7+ Kf8 23.Rf7+ Kg8 24.Rg7+ Kh8 25.Rxh7+',
    summary: {
      en: 'Black\'s king never castled. Steinitz offers a rook on e7 that cannot be taken, and the rook keeps checking down the seventh rank.',
      zh: '黑王一直没能易位。斯坦尼茨在 e7 送车，黑方不能吃，这个车随后沿第七横线不停将军。',
    },
    notes: [
      { at: '22.Rxe7+', en: 'Taking the rook loses: ...Qxe7 drops the c8 rook to Rxc8+, and ...Kxe7 walks into Re1+ and a mating attack. So the rook stays and keeps checking.', zh: '吃车会输：…Qxe7 会被 Rxc8+ 吃掉 c8 的车，…Kxe7 则会遭到 Re1+ 和杀王攻势。所以这个车一直留在那里将军。' },
      { at: '25.Rxh7+', en: 'Here Bardeleben left the hall without resigning. Steinitz then showed the onlookers a forced mate.', zh: '巴德勒本在这里没有认输就离开了赛场。斯坦尼茨随后向观众演示了强制将杀。' },
    ],
    sources: [PGNMENTOR, GITHUB(8)],
  },
  {
    id: 'pillsbury-tarrasch-1895',
    white: P.pillsbury, black: P.tarrasch,
    event: { en: 'Hastings', zh: '黑斯廷斯' }, year: 1895, era: 'classical', result: '1-0', eco: 'D63',
    pgn: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.Nf3 Nbd7 6.Rc1 O-O 7.e3 b6 8.cxd5 exd5 9.Bd3 Bb7 10.O-O c5 11.Re1 c4 12.Bb1 a6 13.Ne5 b5 14.f4 Re8 15.Qf3 Nf8 16.Ne2 Ne4 17.Bxe7 Rxe7 18.Bxe4 dxe4 19.Qg3 f6 20.Ng4 Kh8 21.f5 Qd7 22.Rf1 Rd8 23.Rf4 Qd6 24.Qh4 Rde8 25.Nc3 Bd5 26.Nf2 Qc6 27.Rf1 b4 28.Ne2 Qa4 29.Ng4 Nd7 30.R4f2 Kg8 31.Nc1 c3 32.b3 Qc6 33.h3 a5 34.Nh2 a4 35.g4 axb3 36.axb3 Ra8 37.g5 Ra3 38.Ng4 Bxb3 39.Rg2 Kh8 40.gxf6 gxf6 41.Nxb3 Rxb3 42.Nh6 Rg7 43.Rxg7 Kxg7 44.Qg3+ Kxh6 45.Kh1 Qd5 46.Rg1 Qxf5 47.Qh4+ Qh5 48.Qf4+ Qg5 49.Rxg5 fxg5 50.Qd6+ Kh5 51.Qxd7 c2 52.Qxh7#',
    summary: {
      en: 'A race on opposite wings. Tarrasch\'s queenside pawns reach c2, but Pillsbury\'s kingside attack mates one tempo earlier.',
      zh: '两翼对攻的赛跑。塔拉什的后翼兵已冲到 c2，但皮尔斯伯里的王翼进攻早一步将杀。',
    },
    notes: [
      { at: '14.f4', en: 'White commits to the kingside while Black expands on the queenside.', zh: '白方决定在王翼进攻，黑方则在后翼扩张。' },
      { at: '51...c2', en: 'One step from a new queen, but it is White\'s move.', zh: '离升变只差一步，但轮到白方走棋。' },
      { at: '52.Qxh7#', en: 'The attack arrives first.', zh: '进攻抢先到达。' },
    ],
    sources: [PGNMENTOR, GITHUB(2)],
  },
  {
    id: 'lasker-napier-1904',
    white: P.emLasker, black: P.napier,
    event: { en: 'Cambridge Springs', zh: '剑桥斯普林斯' }, year: 1904, era: 'classical', result: '1-0', eco: 'B34',
    pgn: '1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.d4 cxd4 5.Nxd4 Bg7 6.Be3 d6 7.h3 Nf6 8.g4 O-O 9.g5 Ne8 10.h4 Nc7 11.f4 e5 12.Nde2 d5 13.exd5 Nd4 14.Nxd4 Nxd5 15.Nf5 Nxc3 16.Qxd8 Rxd8 17.Ne7+ Kh8 18.h5 Re8 19.Bc5 gxh5 20.Bc4 exf4 21.Bxf7 Ne4 22.Bxe8 Bxb2 23.Rb1 Bc3+ 24.Kf1 Bg4 25.Bxh5 Bxh5 26.Rxh5 Ng3+ 27.Kg2 Nxh5 28.Rxb7 a5 29.Rb3 Bg7 30.Rh3 Ng3 31.Kf3 Ra6 32.Kxf4 Ne2+ 33.Kf5 Nc3 34.a3 Na4 35.Be3',
    summary: {
      en: 'Both sides leave pieces hanging for many moves. Lasker steers the tactics into an endgame where his king and bishop dominate.',
      zh: '双方连续多步都有子悬着。拉斯克把复杂的战术引向残局，在那里他的王和象占据主动。',
    },
    notes: [
      { at: '16.Qxd8', en: 'In the middle of the tactics Lasker trades queens: the endgame suits him.', zh: '在战术混战中拉斯克兑后：残局对他有利。' },
      { at: '35.Be3', en: 'The endgame is lost for Black, who resigned here.', zh: '这个残局黑方已经守不住，于是在这里认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(1)],
  },
  {
    id: 'rotlewi-rubinstein-1907',
    white: P.rotlewi, black: P.rubinstein,
    nickname: { en: 'Rubinstein\'s Immortal', zh: '鲁宾斯坦的不朽之局' },
    event: { en: 'Łódź', zh: '罗兹' }, year: 1907, era: 'classical', result: '0-1', eco: 'D32',
    pgn: '1.d4 d5 2.Nf3 e6 3.e3 c5 4.c4 Nc6 5.Nc3 Nf6 6.dxc5 Bxc5 7.a3 a6 8.b4 Bd6 9.Bb2 O-O 10.Qd2 Qe7 11.Bd3 dxc4 12.Bxc4 b5 13.Bd3 Rd8 14.Qe2 Bb7 15.O-O Ne5 16.Nxe5 Bxe5 17.f4 Bc7 18.e4 Rac8 19.e5 Bb6+ 20.Kh1 Ng4 21.Be4 Qh4 22.g3 Rxc3 23.gxh4 Rd2 24.Qxd2 Bxe4+ 25.Qg2 Rh3',
    summary: {
      en: 'Black\'s two bishops aim at the white king along the long diagonals. Rubinstein gives up his queen and both rooks are offered to clear the way.',
      zh: '黑方双象沿长对角线瞄准白王。鲁宾斯坦弃后，又把两个车都送上去，为双象清出道路。',
    },
    notes: [
      { at: '22...Rxc3', en: 'Black ignores the attack on the queen and removes the knight that guards e4.', zh: '黑方不管被攻击的后，先吃掉保护 e4 的马。' },
      { at: '23...Rd2', en: 'The second rook is offered too: it deflects the white queen from guarding the bishop on e4.', zh: '第二个车也送上去：把白后引开，不再保护 e4 的象。' },
      { at: '25...Rh3', en: 'Mate on h2 cannot be stopped. White resigned.', zh: 'h2 的将杀已无法阻止，白方认输。' },
    ],
    sources: [PGNMENTOR, WIKI('Rotlewi versus Rubinstein'), GITHUB(8)],
  },
  {
    id: 'reti-tartakower-1910',
    white: P.reti, black: P.tartakower,
    event: { en: 'Vienna (casual game)', zh: '维也纳（非正式对局）' }, year: 1910, era: 'classical', result: '1-0', eco: 'B15',
    pgn: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#',
    summary: {
      en: 'An 11-move miniature. Black grabs a knight and keeps the king in the centre; a queen sacrifice and a double check finish it.',
      zh: '只有 11 回合的短局。黑方贪吃一匹马，王还留在中央；白方弃后加双将结束战斗。',
    },
    notes: [
      { at: '9.Qd8+', en: 'The queen sacrifice drags the king onto the open d-file.', zh: '弃后，把黑王引到打开的 d 线上。' },
      { at: '10.Bg5+', en: 'Double check from the bishop and the rook on d1. After 10...Ke8 11.Rd8 is also mate.', zh: '象和 d1 的车同时将军（双将）。如果 10...Ke8，11.Rd8 同样将杀。' },
    ],
    sources: [PGNMENTOR, GITHUB(4)],
  },
  {
    id: 'levitsky-marshall-1912',
    white: P.levitsky, black: P.marshall,
    event: { en: 'Breslau', zh: '布雷斯劳' }, year: 1912, era: 'classical', result: '0-1', eco: 'C10',
    pgn: '1.d4 e6 2.e4 d5 3.Nc3 c5 4.Nf3 Nc6 5.exd5 exd5 6.Be2 Nf6 7.O-O Be7 8.Bg5 O-O 9.dxc5 Be6 10.Nd4 Bxc5 11.Nxe6 fxe6 12.Bg4 Qd6 13.Bh3 Rae8 14.Qd2 Bb4 15.Bxf6 Rxf6 16.Rad1 Qc5 17.Qe2 Bxc3 18.bxc3 Qxc3 19.Rxd5 Nd4 20.Qh5 Ref8 21.Re5 Rh6 22.Qg5 Rxh3 23.Rc5 Qg3',
    summary: {
      en: 'Famous for its last move: Marshall puts his queen where it can be taken three ways, and every capture loses.',
      zh: '以最后一步闻名：马歇尔把后放到可以被三种方式吃掉的格子上，而无论怎么吃都会输。',
    },
    notes: [
      { at: '23...Qg3', en: 'hxg3 allows ...Ne2 mate; fxg3 allows ...Ne2+ and ...Rxf1 mate; Qxg3 allows ...Ne2+ and wins the queen back. White resigned.', zh: 'hxg3 之后 …Ne2 将杀；fxg3 之后 …Ne2+ 再 …Rxf1 将杀；Qxg3 之后 …Ne2+ 再赢回后。白方认输。' },
    ],
    sources: [WIKI('Levitsky versus Marshall'), GITHUB(4), PGNMENTOR],
    scoreNote: { en: 'Some databases give 1.e4 e6 2.d4; it reaches the same position.', zh: '部分数据库记为 1.e4 e6 2.d4，走到的局面相同。' },
  },
  {
    id: 'lasker-thomas-1912',
    white: P.edLasker, black: P.thomas,
    event: { en: 'London, City of London Chess Club (informal game), 29 October', zh: '伦敦，伦敦市国际象棋俱乐部（非正式对局），10 月 29 日' }, year: 1912, era: 'classical', result: '1-0', eco: 'A40',
    pgn: '1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7 11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#',
    summary: {
      en: 'The great king hunt. After a queen sacrifice on h7 the black king is chased from g8 to g1, and White\'s own king delivers mate.',
      zh: '最著名的追王。白方在 h7 弃后，黑王从 g8 一路被赶到 g1，最后由白王走一步完成将杀。',
    },
    notes: [
      { at: '11.Qxh7+', en: 'The queen sacrifice: the king must take and is driven up the board by checks.', zh: '弃后：黑王只能吃，然后被连续将军赶上棋盘。' },
      { at: '18.Kd2#', en: 'The king move uncovers the rook on a1: mate. 18.O-O-O would also mate, and some books print that, but the earliest sources and Edward Lasker himself give 18.Kd2.', zh: '王一走，a1 的车就露出来将军：将杀。18.O-O-O 同样将杀，有些书也这样记，但最早的出处和爱德华·拉斯克本人都记为 18.Kd2。' },
    ],
    sources: [
      'Edward Lasker, "Fifty Years Ago", Chess Life, June 1962, pp. 126-127 (his own annotated score, ending 18.K-Q2 mate; read from the USCF scan)',
      'Edward Winter, "Chaos in a Miniature", chesshistory.com (gives the earliest published score, Deutsches Wochenschach, 8 December 1912, ending 18 Kd2 mate)',
      WIKI('Edward Lasker'),
      GITHUB(7),
    ],
    scoreNote: { en: 'Sources differ on the first nine moves; this is the order of the earliest 1912 publications. The final move is 18.Kd2#, not 18.O-O-O#.', zh: '各出处前九步的次序不同，这里用 1912 年最早发表的次序。最后一步是 18.Kd2#，不是 18.O-O-O#。' },
  },
  {
    id: 'lasker-capablanca-1914',
    white: P.emLasker, black: P.capablanca,
    event: { en: 'St Petersburg, final', zh: '圣彼得堡，决赛阶段' }, year: 1914, era: 'modern', result: '1-0', eco: 'C68',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.d4 exd4 6.Qxd4 Qxd4 7.Nxd4 Bd6 8.Nc3 Ne7 9.O-O O-O 10.f4 Re8 11.Nb3 f6 12.f5 b6 13.Bf4 Bb7 14.Bxd6 cxd6 15.Nd4 Rad8 16.Ne6 Rd7 17.Rad1 Nc8 18.Rf2 b5 19.Rfd2 Rde7 20.b4 Kf7 21.a3 Ba8 22.Kf2 Ra7 23.g4 h6 24.Rd3 a5 25.h4 axb4 26.axb4 Rae7 27.Kf3 Rg8 28.Kf4 g6 29.Rg3 g5+ 30.Kf3 Nb6 31.hxg5 hxg5 32.Rh3 Rd7 33.Kg3 Ke8 34.Rdh1 Bb7 35.e5 dxe5 36.Ne4 Nd5 37.N6c5 Bc8 38.Nxd7 Bxd7 39.Rh7 Rf8 40.Ra1 Kd8 41.Ra8+ Bc8 42.Nc5',
    summary: {
      en: 'Lasker needed a win and chose a quiet exchange line. His pawn on f5 fixes a hole on e6, a knight settles there, and the black pieces slowly run out of moves.',
      zh: '拉斯克必须取胜，却选择了平稳的交换变例。f5 兵固定了 e6 这个洞，白马在那里扎根，黑方子力渐渐无路可走。',
    },
    notes: [
      { at: '12.f5', en: 'The pawn gives up the e5 square but makes e6 a permanent outpost.', zh: '这个兵放弃了 e5，却让 e6 成为永久的前哨。' },
      { at: '35.e5', en: 'The pawn break opens lines for the rooks and knights at the right moment.', zh: '在恰当的时机挺兵突破，为车和马打开线路。' },
    ],
    sources: [PGNMENTOR, GITHUB(4)],
  },
  {
    id: 'bernstein-capablanca-1914',
    white: P.bernstein, black: P.capablanca,
    event: { en: 'Moscow (exhibition game)', zh: '莫斯科（表演赛）' }, year: 1914, era: 'modern', result: '0-1', eco: 'D63',
    pgn: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Be7 5.Bg5 O-O 6.e3 Nbd7 7.Rc1 b6 8.cxd5 exd5 9.Qa4 Bb7 10.Ba6 Bxa6 11.Qxa6 c5 12.Bxf6 Nxf6 13.dxc5 bxc5 14.O-O Qb6 15.Qe2 c4 16.Rfd1 Rfd8 17.Nd4 Bb4 18.b3 Rac8 19.bxc4 dxc4 20.Rc2 Bxc3 21.Rxc3 Nd5 22.Rc2 c3 23.Rdc1 Rc5 24.Nb3 Rc6 25.Nd4 Rc7 26.Nb5 Rc5 27.Nxc3 Nxc3 28.Rxc3 Rxc3 29.Rxc3 Qb2',
    summary: {
      en: 'A Queen\'s Gambit Declined that ends with one of the best-known deflections: the black queen lands on b2 and White cannot guard both the rook and the back rank.',
      zh: '一局后翼弃兵拒绝，以最著名的引离战术之一结束：黑后落到 b2，白方无法同时保住车和底线。',
    },
    notes: [
      { at: '29...Qb2', en: 'If 30.Qxb2, then 30...Rd1 is mate. The rook on c3 is attacked as well. White resigned.', zh: '如果 30.Qxb2，30...Rd1 将杀；同时 c3 的车也被攻击。白方认输。' },
    ],
    sources: [GITHUB(3)],
  },
  {
    id: 'capablanca-marshall-1918',
    white: P.capablanca, black: P.marshall,
    event: { en: 'New York', zh: '纽约' }, year: 1918, era: 'modern', result: '1-0', eco: 'C89',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 Nf6 12.Re1 Bd6 13.h3 Ng4 14.Qf3 Qh4 15.d4 Nxf2 16.Re2 Bg4 17.hxg4 Bh2+ 18.Kf1 Bg3 19.Rxf2 Qh1+ 20.Ke2 Bxf2 21.Bd2 Bh4 22.Qh3 Rae8+ 23.Kd3 Qf1+ 24.Kc2 Bf2 25.Qf3 Qg1 26.Bd5 c5 27.dxc5 Bxc5 28.b4 Bd6 29.a4 a5 30.axb5 axb4 31.Ra6 bxc3 32.Nxc3 Bb4 33.b6 Bxc3 34.Bxc3 h6 35.b7 Re3 36.Bxf7+',
    summary: {
      en: 'Marshall unveils his Marshall Attack. He sacrifices a pawn with 8...d5 for a king attack; Capablanca takes it, walks his king to safety and wins with his extra material.',
      zh: '马歇尔首次在大赛中亮出“马歇尔攻击”。他用 8...d5 弃兵攻王；卡帕布兰卡接受弃兵，把王走到安全处，再用多出的子力取胜。',
    },
    notes: [
      { at: '8...d5', en: 'Marshall\'s prepared pawn sacrifice, unveiled in this game.', zh: '马歇尔准备已久的弃兵，在这一局亮相。' },
      { at: '20.Ke2', en: 'Capablanca\'s king walks out under fire and survives.', zh: '卡帕布兰卡的王在炮火下走出来，并且活了下来。' },
    ],
    sources: [PGNMENTOR, GITHUB(3)],
  },
  {
    id: 'rubinstein-vidmar-1918',
    white: P.rubinstein, black: P.vidmar,
    event: { en: 'Berlin', zh: '柏林' }, year: 1918, era: 'modern', result: '0-1', eco: 'A52',
    pgn: '1.d4 Nf6 2.c4 e5 3.dxe5 Ng4 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nc3 Qe7 7.Qd5 Bxc3+ 8.bxc3 Qa3 9.Rc1 f6 10.exf6 Nxf6 11.Qd2 d6 12.Nd4 O-O 13.e3 Nxd4 14.cxd4 Ne4 15.Qc2 Qa5+ 16.Ke2 Rxf4 17.exf4 Bf5 18.Qb2 Re8 19.Kf3 Nd2+ 20.Kg3 Ne4+ 21.Kh4 Re6 22.Be2 Rh6+ 23.Bh5 Rxh5+ 24.Kxh5 Bg6+',
    summary: {
      en: 'Vidmar surprises Rubinstein with the Budapest Gambit. An exchange sacrifice on f4 leaves the white king in the open, and it is chased to h5.',
      zh: '维德马尔用布达佩斯弃兵出其不意。黑方在 f4 弃半子，白王暴露在外，最后被赶到 h5。',
    },
    notes: [
      { at: '16...Rxf4', en: 'The exchange sacrifice opens lines towards the white king on e2.', zh: '弃半子，为攻击 e2 的白王打开线路。' },
      { at: '24...Bg6+', en: 'After either king move, ...Qh5 is mate. White resigned.', zh: '白王无论走哪一格，…Qh5 都是将杀。白方认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(1)],
  },
  {
    id: 'bogoljubow-alekhine-1922',
    white: P.bogoljubow, black: P.alekhine,
    event: { en: 'Hastings', zh: '黑斯廷斯' }, year: 1922, era: 'modern', result: '0-1', eco: 'A90',
    pgn: '1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Bb4+ 5.Bd2 Bxd2+ 6.Nxd2 Nc6 7.Ngf3 O-O 8.O-O d6 9.Qb3 Kh8 10.Qc3 e5 11.e3 a5 12.b3 Qe8 13.a3 Qh5 14.h4 Ng4 15.Ng5 Bd7 16.f3 Nf6 17.f4 e4 18.Rfd1 h6 19.Nh3 d5 20.Nf1 Ne7 21.a4 Nc6 22.Rd2 Nb4 23.Bh1 Qe8 24.Rg2 dxc4 25.bxc4 Bxa4 26.Nf2 Bd7 27.Nd2 b5 28.Nd1 Nd3 29.Rxa5 b4 30.Rxa8 bxc3 31.Rxe8 c2 32.Rxf8+ Kh7 33.Nf2 c1=Q+ 34.Nf1 Ne1 35.Rh2 Qxc4 36.Rb8 Bb5 37.Rxb5 Qxb5 38.g4 Nf3+ 39.Bxf3 exf3 40.gxf5 Qe2 41.d5 Kg8 42.h5 Kh7 43.e4 Nxe4 44.Nxe4 Qxe4 45.d6 cxd6 46.f6 gxf6 47.Rd2 Qe2 48.Rxe2 fxe2 49.Kf2 exf1=Q+ 50.Kxf1 Kg7 51.Kf2 Kf7 52.Ke3 Ke6 53.Ke4 d5+',
    summary: {
      en: 'Alekhine plays on the queenside with a pawn that becomes a queen. He even lets his own queen go, because the c-pawn cannot be stopped.',
      zh: '阿廖欣在后翼行动，一个兵最终升变成后。他甚至放弃了自己的后，因为 c 兵已经挡不住。',
    },
    notes: [
      { at: '30...bxc3', en: 'Black takes the white queen and lets his own queen be taken: the c-pawn will queen.', zh: '黑方吃掉白后，任由自己的后被吃：c 兵将会升变。' },
      { at: '33...c1=Q+', en: 'The new queen arrives with check.', zh: '新后带将登场。' },
      { at: '53...d5+', en: 'The pawn ending is lost for White. White resigned.', zh: '兵残局白方必败，白方认输。' },
    ],
    sources: [PGNMENTOR, 'BritBase, Hastings 1922 (britbase.info, via GitHub copy)', GITHUB(2)],
  },
  {
    id: 'saemisch-nimzowitsch-1923',
    white: P.saemisch, black: P.nimzowitsch,
    nickname: { en: 'The Immortal Zugzwang Game', zh: '不朽的楚茨文克之局' },
    event: { en: 'Copenhagen', zh: '哥本哈根' }, year: 1923, era: 'modern', result: '0-1', eco: 'E18',
    pgn: '1.d4 Nf6 2.c4 e6 3.Nf3 b6 4.g3 Bb7 5.Bg2 Be7 6.Nc3 O-O 7.O-O d5 8.Ne5 c6 9.cxd5 cxd5 10.Bf4 a6 11.Rc1 b5 12.Qb3 Nc6 13.Nxc6 Bxc6 14.h3 Qd7 15.Kh2 Nh5 16.Bd2 f5 17.Qd1 b4 18.Nb1 Bb5 19.Rg1 Bd6 20.e4 fxe4 21.Qxh5 Rxf2 22.Qg5 Raf8 23.Kh1 R8f5 24.Qe3 Bd3 25.Rce1 h6',
    summary: {
      en: 'Nimzowitsch gives up a knight for two pawns and total control. At the end White still has all his pieces, but every move loses something: zugzwang.',
      zh: '尼姆佐维奇弃一马换两兵和全面的控制。到最后白方子力一个不少，但每一步都会丢东西：这就是“楚茨文克”（被迫走坏棋）。',
    },
    notes: [
      { at: '21...Rxf2', en: 'Black has given a knight; in return the rooks invade along the f-file.', zh: '黑方已弃一马，换来双车沿 f 线侵入。' },
      { at: '25...h6', en: 'A waiting move. White has no useful move left and resigned.', zh: '一步等着。白方已经没有好棋可走，于是认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(4)],
  },
  {
    id: 'reti-capablanca-1924',
    white: P.reti, black: P.capablanca,
    event: { en: 'New York', zh: '纽约' }, year: 1924, era: 'modern', result: '1-0', eco: 'A15',
    pgn: '1.Nf3 Nf6 2.c4 g6 3.b4 Bg7 4.Bb2 O-O 5.g3 b6 6.Bg2 Bb7 7.O-O d6 8.d3 Nbd7 9.Nbd2 e5 10.Qc2 Re8 11.Rfd1 a5 12.a3 h6 13.Nf1 c5 14.b5 Nf8 15.e3 Qc7 16.d4 Be4 17.Qc3 exd4 18.exd4 N6d7 19.Qd2 cxd4 20.Bxd4 Qxc4 21.Bxg7 Kxg7 22.Qb2+ Kg8 23.Rxd6 Qc5 24.Rad1 Ra7 25.Ne3 Qh5 26.Nd4 Bxg2 27.Kxg2 Qe5 28.Nc4 Qc5 29.Nc6 Rc7 30.Ne3 Ne5 31.R1d5',
    summary: {
      en: 'Réti\'s new "hypermodern" opening, with flank pawns and fianchettoed bishops. It gave Capablanca his first loss in tournament play for eight years.',
      zh: '列蒂的“超现代”开局：从侧翼挺兵、双象侧翼出动。这一局让卡帕布兰卡结束了八年在正式比赛中不败的纪录。',
    },
    notes: [
      { at: '23.Rxd6', en: 'White wins the d6 pawn; the black queen is now short of squares.', zh: '白方吃掉 d6 兵，黑后的活动格越来越少。' },
      { at: '31.R1d5', en: 'The rook attacks the queen. Capablanca resigned.', zh: '车攻击黑后，卡帕布兰卡认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(3)],
  },
  {
    id: 'capablanca-tartakower-1924',
    white: P.capablanca, black: P.tartakower,
    event: { en: 'New York', zh: '纽约' }, year: 1924, era: 'modern', result: '1-0', eco: 'A40',
    pgn: '1.d4 e6 2.Nf3 f5 3.c4 Nf6 4.Bg5 Be7 5.Nc3 O-O 6.e3 b6 7.Bd3 Bb7 8.O-O Qe8 9.Qe2 Ne4 10.Bxe7 Nxc3 11.bxc3 Qxe7 12.a4 Bxf3 13.Qxf3 Nc6 14.Rfb1 Rae8 15.Qh3 Rf6 16.f4 Na5 17.Qf3 d6 18.Re1 Qd7 19.e4 fxe4 20.Qxe4 g6 21.g3 Kf8 22.Kg2 Rf7 23.h4 d5 24.cxd5 exd5 25.Qxe8+ Qxe8 26.Rxe8+ Kxe8 27.h5 Rf6 28.hxg6 hxg6 29.Rh1 Kf8 30.Rh7 Rc6 31.g4 Nc4 32.g5 Ne3+ 33.Kf3 Nf5 34.Bxf5 gxf5 35.Kg3 Rxc3+ 36.Kh4 Rf3 37.g6 Rxf4+ 38.Kg5 Re4 39.Kf6 Kg8 40.Rg7+ Kh8 41.Rxc7 Re8 42.Kxf5 Re4 43.Kf6 Rf4+ 44.Ke5 Rg4 45.g7+ Kg8 46.Rxa7 Rg1 47.Kxd5 Rc1 48.Kd6 Rc2 49.d5 Rc1 50.Rc7 Ra1 51.Kc6 Rxa4 52.d6',
    summary: {
      en: 'A model rook endgame. Capablanca gives away pawns on the queenside to march his king to f6, where king, rook and g-pawn trap the black king.',
      zh: '车残局的范例。卡帕布兰卡放弃后翼的兵，把王一路走到 f6，用王、车和 g 兵困住黑王。',
    },
    notes: [
      { at: '35.Kg3', en: 'White lets the c3 pawn go: the active king is worth more.', zh: '白方放掉 c3 兵：活跃的王更有价值。' },
      { at: '39.Kf6', en: 'King, rook on h7 and the g6 pawn build a mating net.', zh: '王、h7 的车和 g6 兵织成一张杀网。' },
      { at: '52.d6', en: 'The d-pawn runs and Black cannot stop it. Black resigned.', zh: 'd 兵挺进，黑方挡不住，于是认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(4)],
  },
  {
    id: 'reti-alekhine-1925',
    white: P.reti, black: P.alekhine,
    event: { en: 'Baden-Baden', zh: '巴登-巴登' }, year: 1925, era: 'modern', result: '0-1', eco: 'A00',
    pgn: '1.g3 e5 2.Nf3 e4 3.Nd4 d5 4.d3 exd3 5.Qxd3 Nf6 6.Bg2 Bb4+ 7.Bd2 Bxd2+ 8.Nxd2 O-O 9.c4 Na6 10.cxd5 Nb4 11.Qc4 Nbxd5 12.N2b3 c6 13.O-O Re8 14.Rfd1 Bg4 15.Rd2 Qc8 16.Nc5 Bh3 17.Bf3 Bg4 18.Bg2 Bh3 19.Bf3 Bg4 20.Bh1 h5 21.b4 a6 22.Rc1 h4 23.a4 hxg3 24.hxg3 Qc7 25.b5 axb5 26.axb5 Re3 27.Nf3 cxb5 28.Qxb5 Nc3 29.Qxb7 Qxb7 30.Nxb7 Nxe2+ 31.Kh2 Ne4 32.Rc4 Nxf2 33.Bg2 Be6 34.Rcc2 Ng4+ 35.Kh3 Ne5+ 36.Kh2 Rxf3 37.Rxe2 Ng4+ 38.Kh3 Ne3+ 39.Kh2 Nxc2 40.Bxf3 Nd4 41.Rf2 Nxf3+ 42.Rxf3 Bd5',
    summary: {
      en: 'Alekhine starts a long combination with 26...Re3 and plays it through to a won ending: the knights fork and pin until White loses the exchange and the game.',
      zh: '阿廖欣用 26...Re3 开始一个很长的组合，一直算到获胜的残局：双马连续捉双、牵制，白方最终丢了半子，也输掉了比赛。',
    },
    notes: [
      { at: '26...Re3', en: 'The rook steps into attack; Alekhine had to see many moves ahead.', zh: '车冲进白方阵地；阿廖欣必须算到很多步之后。' },
      { at: '42...Bd5', en: 'The bishop attacks the rook on f3 and the knight on b7 at once. White resigned.', zh: '象同时攻击 f3 的车和 b7 的马，白方认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(2)],
    scoreNote: { en: 'Some copies stop at 40...Nd4; the full score ends with 42...Bd5.', zh: '部分抄本止于 40...Nd4；完整棋谱到 42...Bd5 为止。' },
  },
  {
    id: 'torre-lasker-1925',
    white: P.torre, black: P.emLasker,
    event: { en: 'Moscow', zh: '莫斯科' }, year: 1925, era: 'modern', result: '1-0', eco: 'A46',
    pgn: '1.d4 Nf6 2.Nf3 e6 3.Bg5 c5 4.e3 cxd4 5.exd4 Be7 6.Nbd2 d6 7.c3 Nbd7 8.Bd3 b6 9.Nc4 Bb7 10.Qe2 Qc7 11.O-O O-O 12.Rfe1 Rfe8 13.Rad1 Nf8 14.Bc1 Nd5 15.Ng5 b5 16.Na3 b4 17.cxb4 Nxb4 18.Qh5 Bxg5 19.Bxg5 Nxd3 20.Rxd3 Qa5 21.b4 Qf5 22.Rg3 h6 23.Nc4 Qd5 24.Ne3 Qb5 25.Bf6 Qxh5 26.Rxg7+ Kh8 27.Rxf7+ Kg8 28.Rg7+ Kh8 29.Rxb7+ Kg8 30.Rg7+ Kh8 31.Rg5+ Kh7 32.Rxh5 Kg6 33.Rh3 Kxf6 34.Rxh6+ Kg5 35.Rh3 Reb8 36.Rg3+ Kf6 37.Rf3+ Kg6 38.a3 a5 39.bxa5 Rxa5 40.Nc4 Rd5 41.Rf4 Nd7 42.Rxe6+ Kg5 43.g3',
    summary: {
      en: 'The windmill. White leaves the queen en prise, and the rook and bishop take pawn after pawn with discovered checks before winning the queen back.',
      zh: '著名的“风车”。白方把后留给对方吃，车和象借着连续的闪击将军一个接一个吃兵，最后再把后赢回来。',
    },
    notes: [
      { at: '25.Bf6', en: 'The queen on h5 is left hanging: the bishop and rook will win far more.', zh: 'h5 的后任由对方吃：象和车会赢回更多。' },
      { at: '29.Rxb7+', en: 'Each rook move is a discovered check from the bishop on f6.', zh: '车每走一步，f6 的象都会闪击将军。' },
      { at: '32.Rxh5', en: 'The queen is won back; even after the f6 bishop falls, White stays two pawns up.', zh: '白方赢回黑后；即使 f6 的象随后被吃，白方仍多两个兵。' },
    ],
    sources: [PGNMENTOR, GITHUB(2)],
  },
  {
    id: 'alekhine-nimzowitsch-1930',
    white: P.alekhine, black: P.nimzowitsch,
    event: { en: 'San Remo', zh: '圣雷莫' }, year: 1930, era: 'modern', result: '1-0', eco: 'C17',
    pgn: '1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.Bd2 Ne7 6.Nb5 Bxd2+ 7.Qxd2 O-O 8.c3 b6 9.f4 Ba6 10.Nf3 Qd7 11.a4 Nbc6 12.b4 cxb4 13.cxb4 Bb7 14.Nd6 f5 15.a5 Nc8 16.Nxb7 Qxb7 17.a6 Qf7 18.Bb5 N8e7 19.O-O h6 20.Rfc1 Rfc8 21.Rc2 Qe8 22.Rac1 Rab8 23.Qe3 Rc7 24.Rc3 Qd7 25.R1c2 Kf8 26.Qc1 Rbc8 27.Ba4 b5 28.Bxb5 Ke8 29.Ba4 Kd8 30.h4 h5 31.Kh2 g6 32.g3',
    summary: {
      en: 'White piles up on the c-file against the knight on c6 until Black has no good move: every piece is tied to its defence.',
      zh: '白方在 c 线上层层加压，盯住 c6 的马，直到黑方无棋可走：每个子都被拴在防守上。',
    },
    notes: [
      { at: '25.R1c2', en: 'Rooks and queen line up on the c-file against the knight on c6, which the bishop on b5 also pins.', zh: '双车和后在 c 线上排成一列，盯住 c6 的马；b5 的象还牵制着它。' },
      { at: '32.g3', en: 'A waiting move. Black can only lose material, and resigned.', zh: '一步等着。黑方只能丢子，于是认输。' },
    ],
    sources: [PGNMENTOR, GITHUB(1)],
  },
]

// Lesson text and lines for the chess opening course (types and helpers: opening/course.ts).
// Every line is replayed by opening/course.test.ts; book names come from the shipped opening book.
import type { LinePly, OpeningLessonData } from './course'

/** [SAN, Chinese note, English note] per ply. */
const L = (...plies: [string, string, string][]): LinePly[] => plies.map(([san, zh, en]) => ({ san, note: { zh, en } }))
const T = (zh: string, en: string) => ({ zh, en })

const italian: OpeningLessonData = {
  id: 'italian', eco: 'C54', bookName: 'Italian Game: Classical Variation, Giuoco Pianissimo', side: 'r', classic: 'steinitz-bardeleben-1895',
  title: T('意大利开局：中心、出子、易位', 'The Italian Game: centre, development, castling'),
  summary: T('最适合入门的开局：每一步都在争中心、出子或保护王，没有一步浪费。', 'The best first opening to learn: every move fights for the centre, develops a piece or protects the king.'),
  ideas: [
    { title: T('三条开局原则', 'Three opening principles'), body: T('开局的头十步，几乎每一步都应该完成三件事之一：用兵或子力控制中心（d4、d5、e4、e5 四格），把马和象从底线走出来，以及尽早易位让王躲到安全的角落。意大利开局的主线把这三件事做得特别清楚，所以是学开局的第一课。', 'In the first ten moves nearly every move should do one of three things: control the centre (d4, d5, e4, e5) with pawns or pieces, bring the knights and bishops off the back rank, or castle early so the king is safe in a corner. The main line of the Italian Game shows all three very clearly, which is why it is the first lesson.') },
    { title: T('c4 象瞄准 f7', 'The c4 bishop aims at f7'), body: T('白方 3.Bc4 把象放在最活跃的斜线上，直指 f7。f7 兵在开局时只由黑王保护，是黑方阵地最薄弱的一点。很多开局陷阱都围绕 f7 展开，所以黑方要尽快出子、易位，让 f7 得到更多保护。', 'White\'s 3.Bc4 puts the bishop on its most active diagonal, pointing at f7. At the start the f7 pawn is guarded only by the black king, so it is the weakest point in Black\'s camp. Many opening traps revolve around f7, which is why Black wants to develop and castle quickly.') },
    { title: T('慢慢来的“很安静的意大利”', 'The quiet Italian: Giuoco Pianissimo'), body: T('白方先走 c3 和 d3，而不是马上冲 d4。这样中心很稳固，双方都可以从容出子。现代高手也常走这个体系：先把子摆好，以后再用 d4 或王翼的 Nbd2-f1-g3 计划打开局面。', 'White plays c3 and d3 instead of rushing d4. The centre stays solid and both sides can develop in peace. Strong players use this set-up a lot today: put the pieces on good squares first, then open the game later with d4 or a kingside regrouping such as Nbd2-f1-g3.') },
  ],
  plans: {
    white: T('先 c3、d3、短易位，再用 Re1、Bb3、Nbd2-f1-g3 调整子力；时机成熟时走 d4 打开中心，或在王翼 h3、g4 进攻。', 'Play c3, d3 and castle, then regroup with Re1, Bb3 and Nbd2-f1-g3; when ready, open the centre with d4 or expand on the kingside with h3 and g4.'),
    black: T('镜像出子：…d6、…O-O、…a6 给象留退路，再用 …Be6 交换白方的强象，或者 …d5 在中心反击。', 'Mirror White\'s development with ...d6, ...O-O and ...a6 (a retreat square for the bishop), then trade White\'s strong bishop with ...Be6 or strike back in the centre with ...d5.'),
  },
  line: L(
    ['e4', '王前兵进两格，控制 d5 和 f5，同时给后和王翼象打开线路。', 'The king\'s pawn takes two squares, controls d5 and f5 and opens lines for the queen and the light-squared bishop.'],
    ['e5', '黑方同样占据中心，挡住白兵继续前进。', 'Black claims an equal share of the centre and stops the e-pawn from advancing.'],
    ['Nf3', '马出动，同时攻击 e5 兵。出子和制造威胁一举两得。', 'The knight develops and attacks e5 at the same time: development with a threat.'],
    ['Nc6', '黑方用出子来保护 e5，而不是用兵或后。', 'Black defends e5 by developing a piece rather than with a pawn or the queen.'],
    ['Bc4', '象走到最活跃的斜线，瞄准 f7。这就是意大利开局。', 'The bishop goes to its most active diagonal, eyeing f7. This is the Italian Game.'],
    ['Bc5', '黑方照样把象放到对称的位置，瞄准 f2。', 'Black puts the bishop on the mirror square, eyeing f2.'],
    ['c3', '准备以后走 d4 建立两兵中心，也给后让出 b3 格。', 'Prepares d4 to build a two-pawn centre and gives the queen the b3 square.'],
    ['Nf6', '第二个马出动，攻击 e4 兵。', 'The second knight develops and attacks e4.'],
    ['d3', '安静地保护 e4。白方选择慢节奏，不急于打开中心。', 'A calm way to protect e4. White chooses a slow game and does not open the centre yet.'],
    ['d6', '黑方同样巩固 e5，并给 c8 象打开斜线。', 'Black also supports e5 and opens the diagonal for the c8 bishop.'],
    ['O-O', '白王进入安全的角落，h1 车也离中心更近了。', 'The white king goes to safety and the h1 rook comes closer to the centre.'],
    ['O-O', '黑方也易位。双方都完成了三条原则。', 'Black castles too. Both sides have followed all three principles.'],
    ['Re1', '车到 e 线，加强对 e4 的保护，为以后的 d4 做准备。', 'The rook goes to the e-file, adds support to e4 and prepares a later d4.'],
    ['a6', '给黑象准备退路：白方走 b4 赶象时，象可以退到 a7 而不被困住。', 'Gives the bishop a retreat: if White chases it with b4, it can drop back to a7 without being trapped.'],
    ['Bb3', '白象提前退到 b3，避免被 …d5 或 …Na5 赶走，并继续瞄准 f7。', 'White tucks the bishop back to b3 before ...d5 or ...Na5 can hit it, still aiming at f7.'],
    ['Ba7', '黑象也退到安全的 a7，继续盯着 f2。双方阵型都很健康，中局计划由此展开。', 'Black\'s bishop also steps back to safety on a7, still eyeing f2. Both camps are healthy and the middlegame plans start from here.'],
  ),
  traps: [
    {
      id: 'blackburne-shilling', title: T('布莱克本先令弃兵：贪吃 f7 被将死', 'The Blackburne Shilling Gambit: greed on f7 gets mated'),
      san: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#', mistake: 8, outcome: 'mate',
      why: T('5...Qxg2! 同时攻击 h1 车和 e4 兵。白车只能 6.Rf1，然后 6...Qxe4+ 7.Be2 Nf3# 是闷杀式的将死：白王被自己的象和车堵住了。', '5...Qxg2! hits the h1 rook and the e4 pawn. After 6.Rf1 Qxe4+ 7.Be2, 7...Nf3# is mate: the white king is boxed in by its own bishop and rook.'),
      better: { at: 8, san: 'Bxf7+', note: T('白方 4.Nxe5? 已经冒险；被 4...Qg5 叉住 e5 马和 g2 兵后，应该走 5.Bxf7+ Ke7 再处理，局面还过得去。最简单的是第 4 步就走 4.Nxd4 或 4.O-O，不吃 e5。', 'White\'s 4.Nxe5? was already risky. Once 4...Qg5 forks the knight and g2, 5.Bxf7+ Ke7 keeps the game going. Simplest of all is 4.Nxd4 or 4.O-O on move 4, leaving e5 alone.') },
    },
  ],
  quiz: {
    prompt: T('意大利开局主线中，白方为什么先走 c3 和 d3，而不是马上 d4？', 'In the main line, why does White play c3 and d3 before d4?'),
    choices: [
      { text: T('先把中心巩固好、完成出子和易位，再选择打开局面的时机', 'To keep the centre solid, finish development and castle, and choose the moment to open the game later'), correct: true, feedback: T('对。慢节奏让白方先安顿好王和子力，d4 留到最有利的时候。', 'Right. The slow approach lets White settle the king and pieces first and keep d4 for the best moment.') },
      { text: T('因为 d4 在意大利开局里永远是坏棋', 'Because d4 is always a bad move in the Italian'), feedback: T('不对。d4 是白方最主要的突破，只是时机要选好。', 'No. d4 is White\'s main break; it is a question of timing.') },
      { text: T('为了马上进攻 f7 将死黑王', 'To mate the black king on f7 right away'), feedback: T('不对。黑方已经保护好 f7，过早进攻只会浪费时间。', 'No. Black has f7 covered; an early attack only wastes time.') },
    ],
  },
  reviewPrompts: [
    T('不看棋盘，写出意大利开局主线的前 6 步，并说出每一步完成了三条原则中的哪一条。', 'Without a board, write the first six moves of the main line and say which principle each move serves.'),
    T('为什么黑方要走 …a6？如果不走，白方的哪一步会给黑象带来麻烦？', 'Why does Black play ...a6? Without it, which White move would trouble the c5 bishop?'),
    T('在布莱克本先令弃兵里，白方第 5 步应该走什么才不被将死？', 'In the Blackburne Shilling Gambit, what should White play on move 5 to avoid being mated?'),
  ],
}

const ruyLopez: OpeningLessonData = {
  id: 'ruy-lopez', eco: 'C97', bookName: 'Ruy Lopez: Closed, Chigorin Defense', side: 'r', classic: 'capablanca-marshall-1918',
  title: T('西班牙开局：对 e5 的长期压力', 'The Ruy Lopez: long-term pressure on e5'),
  summary: T('白象攻击 e5 的保护者 c6 马，制造一种不立即兑现、但一直存在的压力。', 'White\'s bishop attacks the knight that guards e5, creating pressure that never quite goes away.'),
  ideas: [
    { title: T('攻击保护者', 'Attack the defender'), body: T('3.Bb5 不直接攻击 e5，而是攻击保护 e5 的 c6 马。现在白方还不能 Bxc6 再 Nxe5（黑方能用 …Qd4 或 …Qg5 吃回兵），但随着局面发展，这个威胁会越来越真实，黑方必须一直照顾 e5。', '3.Bb5 does not hit e5 directly; it hits the c6 knight that defends it. Right now Bxc6 and Nxe5 does not win a pawn (Black regains it with ...Qd4 or ...Qg5), but as the game goes on the threat becomes real, and Black has to keep looking after e5.') },
    { title: T('莫菲防御 3...a6', 'The Morphy Defence, 3...a6'), body: T('黑方用 …a6 和 …b5 把白象赶到 b3。白象到 b3 后仍然瞄着 f7，但黑方在后翼得到了空间。代价是 a6、b5 兵以后可能成为白方 a4 冲击的目标。', 'Black uses ...a6 and later ...b5 to push the bishop back to b3. From there it still eyes f7, but Black gains space on the queenside. The price is that a6 and b5 can later become targets for White\'s a4 break.') },
    { title: T('封闭西班牙：慢慢建立 d4', 'The Closed Ruy Lopez: building d4 slowly'), body: T('白方用 c3 和 h3 做准备，再走 d4，建立稳固的两兵中心。h3 很重要：它阻止黑象 …Bg4 牵制 f3 马，否则 d4 兵会失去保护。之后白马常走 Nbd2-f1-g3 转到王翼。', 'White prepares d4 with c3 and h3 and then builds a solid two-pawn centre. h3 matters: it stops ...Bg4 pinning the f3 knight, which would undermine d4. Later White\'s knight often travels Nbd2-f1-g3 to the kingside.') },
  ],
  plans: {
    white: T('c3、h3、d4 建立中心；马走 d2-f1-g3；需要时用 a4 打击黑方后翼兵链，或在王翼 Nf5 进攻。', 'Build the centre with c3, h3 and d4; route the knight d2-f1-g3; hit Black\'s queenside pawns with a4, or attack on the kingside with Nf5.'),
    black: T('守住 e5（…d6、…Re8），用 …Na5 赶走白象，再用 …c5 在后翼扩张；有时 …Bb7 加 …d5 在中心反击。', 'Hold e5 (...d6, ...Re8), chase the bishop with ...Na5 and expand with ...c5; sometimes ...Bb7 and ...d5 strike back in the centre.'),
  },
  line: L(
    ['e4', '占据中心，打开象和后的线路。', 'Takes the centre and opens lines for the bishop and queen.'],
    ['e5', '黑方对称地占据中心。', 'Black takes an equal share of the centre.'],
    ['Nf3', '出马并攻击 e5。', 'Develops and attacks e5.'],
    ['Nc6', '出马保护 e5。', 'Develops and guards e5.'],
    ['Bb5', '西班牙开局：攻击 e5 的保护者。', 'The Ruy Lopez: the bishop attacks the defender of e5.'],
    ['a6', '莫菲防御：先问象“你要换吗？”。', 'The Morphy Defence: Black asks the bishop whether it wants to trade.'],
    ['Ba4', '白象保留下来，继续保持对 c6 的压力。', 'White keeps the bishop and keeps the pressure on c6.'],
    ['Nf6', '出马攻击 e4 兵。', 'Develops and attacks e4.'],
    ['O-O', '白方不保护 e4，而是先易位：如果 …Nxe4，Re1 很快就能夺回。', 'White castles rather than guard e4: if ...Nxe4, Re1 wins the pawn back soon.'],
    ['Be7', '黑象出动，准备易位，这是封闭西班牙的走法。', 'The bishop develops and prepares castling: the Closed Ruy Lopez.'],
    ['Re1', '车保护 e4，现在 Bxc6 和 Nxe5 成为真正的威胁。', 'The rook defends e4, and now Bxc6 followed by Nxe5 is a real threat.'],
    ['b5', '黑方及时赶走白象，解除对 c6 马的压力。', 'Black chases the bishop in time and frees the c6 knight from the pin-like pressure.'],
    ['Bb3', '白象退到 b3，仍然瞄着 f7。', 'The bishop retreats to b3, still aiming at f7.'],
    ['d6', '巩固 e5，并打开 c8 象的斜线。', 'Supports e5 and opens the c8 bishop\'s diagonal.'],
    ['c3', '准备 d4，也给象在 c2 留好退路。', 'Prepares d4 and gives the bishop a retreat on c2.'],
    ['O-O', '黑方完成易位。', 'Black completes castling.'],
    ['h3', '阻止 …Bg4 牵制 f3 马，为 d4 做最后准备。', 'Stops ...Bg4 pinning the f3 knight, the last preparation for d4.'],
    ['Na5', '齐戈林防御：黑马攻击 b3 象，准备 …c5 在后翼扩张。', 'The Chigorin Defence: the knight hits the b3 bishop and prepares ...c5 on the queenside.'],
  ),
  traps: [
    {
      id: 'noahs-ark', title: T('诺亚方舟陷阱：白象被兵关住', 'Noah\'s Ark trap: the bishop is caged by pawns'),
      san: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4', mistake: 14, outcome: 'trapped', trapped: 'b3',
      why: T('8...c5! 先赶后，再用 …Be6 和 …c4 把 b3 象困住：a4 被 b5 兵控制，c4 被兵占住，a2、c2 是白方自己的兵。白象已无路可走，白方最多只能用它换几个兵，例如 12.Bxc4 bxc4 13.Qxc4。', '8...c5! chases the queen, and ...Be6 and ...c4 then trap the b3 bishop: a4 is covered by the b5 pawn, c4 is taken, and a2 and c2 hold White\'s own pawns. The bishop has nowhere to go, and the most White can get for it is a few pawns, for example 12.Bxc4 bxc4 13.Qxc4.'),
      better: { at: 14, san: 'c3', note: T('不要用后吃 d4。8.c3 弃一个兵换取出子，是这个变例的标准走法。', 'Do not recapture on d4 with the queen. 8.c3, offering a pawn for development, is the standard move here.') },
    },
    {
      id: 'exchange-grab', title: T('兑换变例：5.Nxe5? 吃不到兵', 'Exchange Variation: 5.Nxe5? does not win a pawn'),
      san: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5 Qd4 Nf3 Qxe4+ Qe2 Qxe2+ Kxe2', mistake: 8, also: ['Qg5'], outcome: 'regain',
      why: T('5...Qd4! 同时攻击 e5 马和 e4 兵，白马退回后黑后吃掉 e4，还将军。兵被吃回，白王也失去了易位权。这就是第 3 步 Bb5 时“威胁还不存在”的原因。', '5...Qd4! hits the knight on e5 and the pawn on e4. After the knight retreats, the queen takes e4 with check. The pawn is back and the white king has lost the right to castle. This is why Bxc6 and Nxe5 is not yet a threat on move 3.'),
      better: { at: 8, san: 'O-O', note: T('兑换变例的正常走法是 5.O-O：先易位，以后黑方 e5 兵才会真正受到威胁。', 'The normal move is 5.O-O: castle first, and only then does e5 come under real pressure.') },
    },
  ],
  quiz: {
    prompt: T('封闭西班牙中，白方为什么要先走 h3 再走 d4？', 'In the Closed Ruy Lopez, why does White play h3 before d4?'),
    choices: [
      { text: T('防止 …Bg4 牵制 f3 马，使 d4 兵失去保护', 'To stop ...Bg4 pinning the f3 knight, which would leave d4 short of protection'), correct: true, feedback: T('对。f3 马保护 d4，被牵制后中心就不稳了。', 'Right. The f3 knight guards d4; once pinned, the centre wobbles.') },
      { text: T('为了准备 g4 马上进攻黑王', 'To prepare an immediate g4 attack on the king'), feedback: T('不对。h3 是预防性的走法，不是进攻的开始。', 'No. h3 is a prophylactic move, not the start of an attack.') },
      { text: T('给白王一个逃跑的空格', 'To give the white king an escape square'), feedback: T('这是 h3 的副作用，但不是在 d4 之前走它的主要原因。', 'That is a side benefit, but not the main reason to play it before d4.') },
    ],
  },
  reviewPrompts: [
    T('说明 3.Bb5 为什么是“攻击保护者”，以及为什么第 4 步时 Bxc6 和 Nxe5 还赢不到兵。', 'Explain why 3.Bb5 attacks the defender, and why Bxc6 plus Nxe5 does not yet win a pawn on move 4.'),
    T('不看棋盘，摆出诺亚方舟陷阱最后的局面，说出白象为什么无路可逃。', 'Without a board, set up the final position of Noah\'s Ark trap and say why the bishop cannot escape.'),
    T('齐戈林防御中 …Na5 和 …c5 各有什么作用？', 'In the Chigorin Defence, what do ...Na5 and ...c5 each achieve?'),
  ],
}

const petrov: OpeningLessonData = {
  id: 'petrov', eco: 'C42', bookName: 'Petrov\'s Defense: Classical Attack, Mason-Showalter Variation', side: 'b',
  title: T('俄罗斯防御（彼得罗夫）：对称反击', 'Petrov\'s Defence: counter-attack instead of defence'),
  summary: T('黑方不保护 e5，而是马上反击 e4。局面对称、稳固，但不能照抄白方的每一步。', 'Black does not defend e5 but counter-attacks e4. The game is symmetrical and solid, but Black must not copy every move.'),
  ideas: [
    { title: T('以攻代守', 'Counter-attack instead of defence'), body: T('2...Nf6 不保护 e5，而是攻击 e4。如果白方吃 e5，黑方先走 …d6 赶走白马，再吃 e4。这样中心兵对称地被兑换，局面开放而平衡，是顶级棋手常用的稳健防御。', '2...Nf6 leaves e5 unprotected and attacks e4 instead. If White takes on e5, Black first kicks the knight with ...d6 and only then takes e4. The centre pawns are traded evenly and the position is open and balanced; top players use it as a solid defence.') },
    { title: T('不要照抄', 'Do not copy'), body: T('3.Nxe5 之后马上 3...Nxe4? 是最常见的错误。白方 4.Qe2! 把后放到 e 线上，黑马一旦离开，e 线就打开，后会将军并抽吃。所以黑方先走 3...d6，等白马退回后才吃 e4。', 'After 3.Nxe5 the instant 3...Nxe4? is the classic mistake. 4.Qe2! puts the queen on the e-file, and once the black knight moves the file opens with check. That is why Black plays 3...d6 first and takes e4 only after the knight has retreated.') },
    { title: T('经典进攻：d4 和 Bd3', 'The Classical Attack: d4 and Bd3'), body: T('白方用 d4 和 Bd3 攻击中心的黑马。黑方用 …d5 支撑马，再走 …Nc6、…Be7 和短易位。双方结构对称，比的是谁的子力更积极。', 'White hits the centralised knight with d4 and Bd3. Black supports it with ...d5 and continues ...Nc6, ...Be7 and castling. The structure is symmetrical, so the fight is about whose pieces are more active.') },
  ],
  plans: {
    white: T('d4、Bd3、O-O、c4 攻击黑方中心马和 d5 兵；用 Re1 和 Nc3 增加压力。', 'Play d4, Bd3, O-O and c4 to undermine the knight and d5; add pressure with Re1 and Nc3.'),
    black: T('马守在 e4，…d5、…Nc6、…Be7、…O-O；需要时 …Bf5 或 …Bg4 发展，把中心马的支撑保持住。', 'Keep the knight on e4 with ...d5, ...Nc6, ...Be7 and ...O-O; develop with ...Bf5 or ...Bg4 so the knight stays supported.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['e5', '黑方对称应对。', 'Black answers symmetrically.'],
    ['Nf3', '出马攻击 e5。', 'Develops and attacks e5.'],
    ['Nf6', '俄罗斯防御：不保护 e5，反过来攻击 e4。', 'Petrov\'s Defence: rather than defend e5, Black attacks e4.'],
    ['Nxe5', '白方先吃兵。', 'White takes the pawn first.'],
    ['d6', '关键的中间着：先赶走白马，不要急着吃 e4。', 'The key in-between move: kick the knight first, do not rush to take e4.'],
    ['Nf3', '白马退回最自然的格子。', 'The knight goes back to its most natural square.'],
    ['Nxe4', '现在吃 e4 是安全的，物质平衡。', 'Now taking e4 is safe, and material is level.'],
    ['d4', '白方占据中心，限制黑马的退路。', 'White takes the centre and limits the knight\'s retreats.'],
    ['d5', '黑方用兵支撑 e4 马。', 'Black supports the e4 knight with a pawn.'],
    ['Bd3', '经典进攻：出象攻击黑马，也为易位做准备。', 'The Classical Attack: the bishop develops, hits the knight and prepares castling.'],
    ['Nc6', '出马，控制 d4 和 e5。', 'Develops and controls d4 and e5.'],
    ['O-O', '白方易位，准备 Re1 增加 e 线压力。', 'White castles, ready for Re1 and pressure on the e-file.'],
    ['Be7', '黑方准备易位，完成出子。', 'Black prepares to castle and completes development.'],
  ),
  traps: [
    {
      id: 'copycat', title: T('照抄的代价：4...Nf6?? 5.Nc6+ 抽后', 'The price of copying: 4...Nf6?? 5.Nc6+ wins the queen'),
      san: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+ Be7 Nxd8 Kxd8', mistake: 7, outcome: 'material', gain: 5,
      why: T('5.Nc6+! 是闪击：白马离开 e5，e2 后沿 e 线将军，同时马攻击 d8 后。黑方必须应将，白马接着吃后。', '5.Nc6+! is a discovered attack: the knight leaves e5, the queen on e2 gives check down the e-file, and the knight attacks the queen on d8. Black must answer the check and the queen falls.'),
      better: { at: 7, san: 'Qe7', note: T('4...Qe7 挡住 e 线，局面还能继续，但黑方已经落后出子。真正的改进在第 3 步：3...d6！', '4...Qe7 blocks the file and the game goes on, though Black is behind in development. The real improvement is on move 3: 3...d6!') },
    },
  ],
  quiz: {
    prompt: T('3.Nxe5 之后，黑方为什么要先走 3...d6？', 'After 3.Nxe5, why does Black play 3...d6 first?'),
    choices: [
      { text: T('先赶走白马，避免 Qe2 沿 e 线的闪击', 'To kick the knight away first and avoid a discovered attack down the e-file after Qe2'), correct: true, feedback: T('对。白马在 e5 时，黑马离开 e4 会让 e 线打开。', 'Right. With the white knight on e5, moving the black knight off e4 would open the e-file.') },
      { text: T('为了保护 e5 兵', 'To protect the e5 pawn'), feedback: T('e5 兵已经被吃掉了，…d6 是在攻击白马。', 'The e5 pawn is already gone; ...d6 attacks the knight.') },
      { text: T('为了马上易位', 'To castle immediately'), feedback: T('…d6 并不能帮助短易位，它的作用是赶马。', '...d6 does not help castling; its job is to kick the knight.') },
    ],
  },
  reviewPrompts: [
    T('写出 3...Nxe4? 4.Qe2 之后黑方的正确应对，并说明 4...Nf6?? 为什么输后。', 'Write Black\'s correct reply to 3...Nxe4? 4.Qe2, and explain why 4...Nf6?? loses the queen.'),
    T('主线中黑马在 e4 时，有哪些棋子在保护它？白方用什么走法攻击它？', 'In the main line, what supports the knight on e4, and which White moves attack it?'),
    T('用一句话解释“以攻代守”在俄罗斯防御里的意思。', 'In one sentence, explain what "counter-attack instead of defence" means in the Petrov.'),
  ],
}

const philidor: OpeningLessonData = {
  id: 'philidor', eco: 'C41', bookName: 'Philidor Defense: Lion Variation', side: 'b', classic: 'opera-1858',
  title: T('菲利多尔防御：坚固但被动', 'The Philidor Defence: solid but passive'),
  summary: T('黑方用 …d6 保护 e5，阵型坚固，但象被关住，走错一步就会落入经典陷阱。', 'Black guards e5 with ...d6. The set-up is solid but cramped, and one careless move walks into a famous trap.'),
  ideas: [
    { title: T('用兵保护 e5', 'Guarding e5 with a pawn'), body: T('2...d6 用兵保护 e5，黑方中心很牢固。缺点是 f8 象被自己的兵挡住，只能走到 e7，比较被动。白方通常获得更多空间，黑方要耐心地完成出子，再寻找 …c6、…b5 或 …exd4 的反击。', '2...d6 guards e5 with a pawn and keeps the centre firm. The drawback is that the f8 bishop is blocked by its own pawn and can only go to e7. White usually gets more space, so Black has to finish developing patiently and then look for counterplay with ...c6, ...b5 or ...exd4.') },
    { title: T('狮子阵型', 'The Lion set-up'), body: T('现代走法是先 …Nf6，再 …Nbd7、…Be7、…O-O，这样黑方保持 e5 兵不被兑换，叫“狮子变例”。走子顺序很重要：如果 …Nd7 太早而 …Be7 走在 …Ngf6 之前，就会被下面的陷阱惩罚。', 'The modern way is ...Nf6 first, then ...Nbd7, ...Be7 and ...O-O, keeping the e5 pawn in place: the Lion Variation. Move order matters. If ...Nd7 comes early and ...Be7 is played before ...Ngf6, the trap below punishes it.') },
    { title: T('勒加尔杀法', 'Légal\'s mate'), body: T('菲利多尔防御里最有名的是勒加尔杀法：黑方用 …Bg4 牵制白马，白方却弃后，用两马一象将死。牵制只对“后”有效，对“王”才是绝对的：被牵制的马仍然可以走。', 'The most famous Philidor trap is Légal\'s mate: Black pins the knight with ...Bg4, White gives up the queen and mates with two knights and a bishop. A pin against the queen is not absolute, so the pinned knight may still move.') },
  ],
  plans: {
    white: T('d4、Nc3、Bc4、O-O，占据空间；用 Re1、a4 限制黑方后翼，等待黑方阵型出现弱点。', 'Gain space with d4, Nc3, Bc4 and O-O; restrain Black\'s queenside with Re1 and a4, and wait for weaknesses.'),
    black: T('…Nf6、…Nbd7、…Be7、…O-O、…c6，然后 …b5 或 …exd4 加 …Re8 寻找反击。', 'Play ...Nf6, ...Nbd7, ...Be7, ...O-O and ...c6, then look for counterplay with ...b5 or ...exd4 and ...Re8.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['e5', '黑方对称应对。', 'Black answers symmetrically.'],
    ['Nf3', '出马攻击 e5。', 'Develops and attacks e5.'],
    ['d6', '菲利多尔防御：用兵保护 e5，代价是 f8 象被挡住。', 'The Philidor Defence: a pawn guards e5, at the cost of blocking the f8 bishop.'],
    ['d4', '白方马上挑战中心。', 'White challenges the centre at once.'],
    ['Nf6', '现代走子顺序：先出王翼马攻击 e4，避免陷阱。', 'The modern order: the kingside knight first, hitting e4 and avoiding the traps.'],
    ['Nc3', '保护 e4 并出子。', 'Defends e4 and develops.'],
    ['Nbd7', '狮子阵型：马到 d7 支撑 e5，保持中心不兑换。', 'The Lion set-up: the knight on d7 supports e5 so the centre stays put.'],
    ['Bc4', '白象瞄准 f7，这是黑方必须注意的点。', 'The bishop aims at f7, the point Black must watch.'],
    ['Be7', '现在 …Be7 是安全的，因为 f6 马已经出动，白方没有 dxe5 加 Qd5 的手段。', 'Now ...Be7 is safe, because the f6 knight is out and White has no dxe5 plus Qd5 trick.'],
    ['O-O', '白方易位，王进入安全的角落。', 'White castles into safety.'],
    ['O-O', '黑方也易位。阵型坚固，接下来是 …c6 和后翼反击。', 'Black castles too. The camp is solid; next come ...c6 and queenside play.'],
  ),
  traps: [
    {
      id: 'legal-mate', title: T('勒加尔杀法：弃后后将死', 'Légal\'s mate: a queen sacrifice and mate'),
      san: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', mistake: 9, outcome: 'mate',
      why: T('6.Bxf7+! Ke7 7.Nd5#。黑王被自己的后和象挡住，e5 马、f7 象和 d5 马封住了所有出路。', '6.Bxf7+! Ke7 7.Nd5# follows. The king is hemmed in by its own queen and bishop, and the knights on e5 and d5 with the bishop on f7 cover every flight square.'),
      better: { at: 9, san: 'dxe5', note: T('5...dxe5 6.Qxg4 只丢一个兵。更好的是在第 4 步不走 …g6，例如 4...Nf6 或 4...c6。', '5...dxe5 6.Qxg4 only loses a pawn. Better still is not to play ...g6 on move 4, for example 4...Nf6 or 4...c6.') },
    },
    {
      id: 'early-be7', title: T('走子顺序错误：4...Be7? 丢兵', 'Wrong move order: 4...Be7? drops a pawn'),
      san: 'e4 e5 Nf3 d6 d4 Nd7 Bc4 Be7 dxe5 Nxe5 Nxe5 dxe5 Qh5 g6 Qxe5 Nf6', mistake: 7, outcome: 'material', gain: 1,
      why: T('5.dxe5! 之后 5...Nxe5 6.Nxe5 dxe5 7.Qh5! 同时攻击 e5 兵和 f7（与 c4 象配合威胁 Qxf7#），黑方保不住 e5。如果 5...dxe5，6.Qd5 马上威胁 Qxf7#。', '5.dxe5! and after 5...Nxe5 6.Nxe5 dxe5 7.Qh5! the queen hits e5 and f7 (with the c4 bishop, Qxf7# is threatened), so e5 falls. If 5...dxe5, 6.Qd5 threatens Qxf7# at once.'),
      better: { at: 7, san: 'c6', note: T('在 …Nd7 体系里，先走 4...c6 或回到正常次序 …Ngf6 再 …Be7。', 'In the ...Nd7 set-up, play 4...c6 first, or go back to the normal order with ...Ngf6 before ...Be7.') },
    },
  ],
  quiz: {
    prompt: T('勒加尔杀法里，为什么白方可以让 f3 马离开，即使它被 g4 象牵制？', 'In Légal\'s mate, why may the f3 knight move even though the g4 bishop pins it?'),
    choices: [
      { text: T('牵制的目标是后不是王，走马是合法的；丢后换来了将死', 'The pin is against the queen, not the king, so the move is legal, and the lost queen buys a mate'), correct: true, feedback: T('对。只有对王的牵制才是绝对的。', 'Right. Only a pin against the king is absolute.') },
      { text: T('因为 g4 象其实没有攻击到 d1', 'Because the g4 bishop does not really attack d1'), feedback: T('不对，黑象确实吃掉了 d1 后。', 'No, the bishop really does take the queen on d1.') },
      { text: T('因为白方已经易位了', 'Because White has already castled'), feedback: T('白方并没有易位，这和易位无关。', 'White has not castled; it has nothing to do with castling.') },
    ],
  },
  reviewPrompts: [
    T('在棋盘上摆出勒加尔杀法的最后局面，数一数黑王周围每个格子被哪个白子控制。', 'Set up the final position of Légal\'s mate and name the white piece that covers each square around the black king.'),
    T('狮子阵型的正确走子顺序是什么？为什么 …Be7 要等到 …Ngf6 之后？', 'What is the correct move order of the Lion set-up, and why must ...Be7 wait until after ...Ngf6?'),
    T('菲利多尔防御的主要缺点是什么？黑方用哪些兵的推进来反击？', 'What is the main drawback of the Philidor, and which pawn moves give Black counterplay?'),
  ],
}

const kingsGambit: OpeningLessonData = {
  id: 'kings-gambit', eco: 'C36', bookName: 'King\'s Gambit Accepted: Abbazia Defense', side: 'r', classic: 'immortal-1851',
  title: T('王翼弃兵：用一个兵换时间和线路', 'The King\'s Gambit: a pawn for time and open lines'),
  summary: T('白方第二步就弃 f 兵，换取中心和 f 线。黑方最好的办法往往是及时还兵、快速出子。', 'White offers the f-pawn on move two for the centre and the f-file. Black\'s best answer is often to give the pawn back and develop fast.'),
  ideas: [
    { title: T('弃兵是什么', 'What a gambit is'), body: T('弃兵就是主动送掉一个兵，换取别的东西：更快的出子、开放的线路或更强的中心。2.f4 如果被 …exf4 吃掉，白方就可以走 d4 占据中心，f 线也会在易位后对准 f7。弃兵方必须利用好这段时间，否则只是少了一个兵。', 'A gambit gives a pawn away on purpose for something else: faster development, open lines or a stronger centre. If Black takes 2.f4 with ...exf4, White can play d4 and, after castling, aim the f-file at f7. The gambiteer has to use that time; otherwise they are simply a pawn down.') },
    { title: T('王的安全也被削弱了', 'The white king is weakened too'), body: T('f2 兵离开后，e1-h4 斜线被打开，黑方 …Qh4+ 的将军经常出现。白方要特别小心：任何让王留在 e1、又让黑后进到 h4 的局面，都可能出现下面那种抽车或将死。', 'With the f-pawn gone, the e1-h4 diagonal is open and ...Qh4+ is a recurring check. White must be careful: any position with the king on e1 and the black queen arriving on h4 can produce the kind of rook loss or mate shown below.') },
    { title: T('现代防御：3...d5', 'The Modern Defence: 3...d5'), body: T('黑方吃兵后马上 …d5 还掉一个兵，换来快速出子和中心的空间。黑方不贪恋多一个兵，而是让白方的“补偿”失去意义：线路是打开了，但黑方的子力比白方更早出来。', 'After taking, Black plays ...d5 to return a pawn in exchange for quick development and space in the centre. Black does not cling to the extra pawn; the lines White opened now serve Black, whose pieces come out first.') },
  ],
  plans: {
    white: T('Nf3 阻止 …Qh4+，然后 Bc4、d4、O-O，用 f 线和 c4 象一起攻击 f7；需要时 Bxf4 吃回兵。', 'Play Nf3 to stop ...Qh4+, then Bc4, d4 and O-O, aiming the f-file and the c4 bishop at f7; win the pawn back with Bxf4 when convenient.'),
    black: T('现代防御：…d5、…Nf6、…Nxd5、…Be7、…O-O，快速出子；或者用 …g5 保住多兵，但王翼会变弱。', 'In the Modern Defence play ...d5, ...Nf6, ...Nxd5, ...Be7 and ...O-O and develop fast; or hold the pawn with ...g5 at the cost of a looser kingside.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['e5', '黑方对称应对。', 'Black answers symmetrically.'],
    ['f4', '王翼弃兵：用 f 兵攻击 e5，准备打开 f 线。', 'The King\'s Gambit: the f-pawn hits e5 and prepares to open the f-file.'],
    ['exf4', '黑方接受弃兵，多一个兵，也让白方失去了 e5 的目标。', 'Black accepts: a pawn up, and White no longer has a pawn on e5 to fight for.'],
    ['Nf3', '最重要的一步：出马并阻止 …Qh4+。', 'The most important move: develops and prevents ...Qh4+.'],
    ['d5', '现代防御：立即还兵，打开黑方子力的线路。', 'The Modern Defence: Black returns the pawn at once and opens lines for the pieces.'],
    ['exd5', '白方吃掉 d5，物质恢复平衡。', 'White takes on d5 and material is level again.'],
    ['Nf6', '出马攻击 d5，准备 …Nxd5 把马放到中心。黑方的出子已经领先。', 'The knight develops and hits d5, preparing ...Nxd5 with a centralised knight. Black is already ahead in development.'],
  ),
  traps: [
    {
      id: 'early-fxe5', title: T('王翼弃兵拒绝：3.fxe5?? Qh4+ 抽车', 'King\'s Gambit Declined: 3.fxe5?? Qh4+ wins a rook'),
      san: 'e4 e5 f4 Bc5 fxe5 Qh4+ g3 Qxe4+ Qe2 Qxh1', mistake: 4, outcome: 'material', gain: 5,
      why: T('3...Qh4+! 利用打开的 e1-h4 斜线。4.g3 Qxe4+ 同时将军并攻击 h1 车；5.Qe2 Qxh1 黑方多一个车。如果 4.Ke2，则 4...Qxe4# 直接将死。', '3...Qh4+! uses the open e1-h4 diagonal. After 4.g3 Qxe4+ the queen checks and hits the h1 rook, and 5.Qe2 Qxh1 leaves Black a rook up. If 4.Ke2, 4...Qxe4# is mate on the spot.'),
      better: { at: 4, san: 'Nf3', note: T('黑方 2...Bc5 占住了 g1-a7 斜线，白方暂时不能易位，所以先 3.Nf3 出子并控制 h4。', 'After 2...Bc5 the bishop holds the g1-a7 diagonal and White cannot castle for now, so play 3.Nf3 first, developing and covering h4.') },
    },
  ],
  quiz: {
    prompt: T('王翼弃兵里，白方第 3 步走 Nf3 最重要的作用是什么？', 'What is the most important job of 3.Nf3 in the King\'s Gambit?'),
    choices: [
      { text: T('控制 h4，阻止 …Qh4+ 将军', 'To cover h4 and stop the ...Qh4+ check'), correct: true, feedback: T('对。f 兵离开后，…Qh4+ 是白方最需要防范的。', 'Right. With the f-pawn gone, ...Qh4+ is what White must guard against first.') },
      { text: T('马上攻击 f7', 'To attack f7 immediately'), feedback: T('Nf3 本身不攻击 f7，那是 Bc4 和 f 线的工作。', 'Nf3 does not hit f7; that is the job of Bc4 and the f-file.') },
      { text: T('保护 e4 兵', 'To protect the e4 pawn'), feedback: T('Nf3 并不保护 e4。', 'Nf3 does not protect e4.') },
    ],
  },
  reviewPrompts: [
    T('说出弃兵方用一个兵换来的三样东西，并用王翼弃兵举例。', 'Name three things a gambiteer gets for a pawn, using the King\'s Gambit as the example.'),
    T('写出 2...Bc5 3.fxe5?? 之后黑方赢车的走法；如果白方走 4.Ke2，会怎样？', 'Write how Black wins a rook after 2...Bc5 3.fxe5??, and what happens after 4.Ke2.'),
    T('现代防御中黑方为什么愿意马上还兵？', 'In the Modern Defence, why is Black happy to give the pawn back at once?'),
  ],
}

const sicilian: OpeningLessonData = {
  id: 'sicilian', eco: 'B90', bookName: 'Sicilian Defense: Najdorf Variation, English Attack', side: 'b', classic: 'lasker-napier-1904',
  title: T('西西里防御：从第一步开始的不平衡', 'The Sicilian Defence: imbalance from move one'),
  summary: T('黑方用 c 兵换白方的 d 兵，得到半开放的 c 线和多一个中心兵，双方各攻一翼。', 'Black trades the c-pawn for White\'s d-pawn, gaining the half-open c-file and an extra centre pawn. Each side attacks on its own wing.'),
  ideas: [
    { title: T('不对称的兵形', 'An unbalanced pawn structure'), body: T('1...c5 控制 d4，但不在 e5 上对称占位。白方 3.d4 cxd4 4.Nxd4 后，黑方多一个中心兵（d 和 e 兵对白方的 e 兵），c 线半开放；白方则出子更快、空间更大。这种不平衡让双方都能下赢，所以西西里是最受欢迎的防御之一。', '1...c5 controls d4 without mirroring White. After 3.d4 cxd4 4.Nxd4 Black has two centre pawns (d and e) against one, plus the half-open c-file; White has faster development and more space. Because the balance is uneven, both sides can play to win, which makes the Sicilian one of the most popular defences.') },
    { title: T('纳依道夫 5...a6', 'The Najdorf, 5...a6'), body: T('…a6 是一步多用途的准备：控制 b5，阻止白马或白象跳到 b5；为 …b5 在后翼扩张做准备；还保留 …e5 或 …e6 的选择。看起来很慢，其实是让白方先表态。', '...a6 is a multi-purpose waiting move: it controls b5 so no white knight or bishop lands there, prepares ...b5 to expand on the queenside, and keeps both ...e5 and ...e6 available. It looks slow but makes White commit first.') },
    { title: T('英国式进攻：两边易位', 'The English Attack: opposite-side castling'), body: T('白方 Be3、f3、Qd2、O-O-O，再冲 g4、h4 进攻黑王；黑方短易位，用 …b5、…b4 和 c 线反攻白王。两边王在不同翼时，谁的进攻快谁就占优，所以每一步都要算时间。', 'White plays Be3, f3, Qd2 and O-O-O, then storms with g4 and h4; Black castles short and counter-attacks with ...b5, ...b4 and the c-file. With the kings on opposite wings, the faster attack usually wins, so every tempo counts.') },
  ],
  plans: {
    white: T('Be3、f3、Qd2、O-O-O，然后 g4、g5、h4 推兵进攻黑王；控制 d5 格。', 'Play Be3, f3, Qd2 and O-O-O, then push g4, g5 and h4 at the black king; keep control of d5.'),
    black: T('…Be7、…O-O、…Nbd7，然后 …b5、…b4、…Rc8 沿 c 线反击；时机成熟时 …d5 解放局面。', 'Play ...Be7, ...O-O and ...Nbd7, then counter with ...b5, ...b4 and ...Rc8 on the c-file; free the game with ...d5 when it works.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['c5', '西西里防御：从侧面控制 d4，不给白方对称的局面。', 'The Sicilian: Black controls d4 from the side and refuses a symmetrical game.'],
    ['Nf3', '出马，准备 d4。', 'Develops and prepares d4.'],
    ['d6', '控制 e5，并为 c8 象打开斜线。', 'Controls e5 and opens the c8 bishop\'s diagonal.'],
    ['d4', '白方打开中心，这是“开放西西里”。', 'White opens the centre: the Open Sicilian.'],
    ['cxd4', '黑方用 c 兵换 d 兵，得到半开放的 c 线。', 'Black trades the c-pawn for the d-pawn and gets the half-open c-file.'],
    ['Nxd4', '白马占据中心，出子领先。', 'The knight takes the centre; White leads in development.'],
    ['Nf6', '出马并攻击 e4，逼白方用子保护它。', 'Develops and hits e4, forcing White to defend it with a piece.'],
    ['Nc3', '保护 e4 并出子。', 'Defends e4 and develops.'],
    ['a6', '纳依道夫变例：控制 b5，准备 …b5 和 …e5。', 'The Najdorf: controls b5 and prepares ...b5 and ...e5.'],
    ['Be3', '英国式进攻的开始：象出动，准备 f3、Qd2 和长易位。', 'The start of the English Attack: the bishop develops, ready for f3, Qd2 and long castling.'],
    ['e5', '黑方赶走中心的白马，同时争夺 d4。代价是 d5 格成了弱点。', 'Black kicks the centralised knight and fights for d4. The price is a hole on d5.'],
    ['Nb3', '白马退到 b3，从这里继续盯着 d4 和 c5。', 'The knight drops back to b3, still watching d4 and c5.'],
    ['Be6', '黑象控制 d5，正是 …e5 留下的弱格。', 'The bishop covers d5, the very square ...e5 weakened.'],
    ['f3', '支撑 e4，准备 g4 冲兵，也阻止 …Ng4 骚扰 e3 象。', 'Supports e4, prepares g4 and stops ...Ng4 from harassing the e3 bishop.'],
  ),
  traps: [
    {
      id: 'morra-f7', title: T('史密斯-莫拉弃兵：…Bg4? 被 Bxf7+ 惩罚', 'Smith-Morra Gambit: ...Bg4? is punished by Bxf7+'),
      san: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Bg4 Bxf7+ Kxf7 Ng5+ Ke8 Qxg4', mistake: 11, outcome: 'material', gain: 1,
      why: T('7.Bxf7+! Kxf7 8.Ng5+：马将军，同时让开了 d1 后去 g4 的斜线。黑王移开后，白后吃掉 g4 象。白方净得一个兵，黑王也失去了易位权。', '7.Bxf7+! Kxf7 8.Ng5+: the knight checks and uncovers the queen\'s diagonal from d1 to g4. Once the king moves, the queen takes the bishop on g4. White wins a pawn net and the black king can no longer castle.'),
      better: { at: 11, san: 'e6', note: T('6...e6 先挡住 c4 象对 f7 的斜线，然后再考虑出象。', '6...e6 first blocks the c4 bishop\'s line to f7; develop the bishop after that.') },
    },
  ],
  quiz: {
    prompt: T('纳依道夫的 5...a6 主要控制哪个格子？', 'Which square does the Najdorf\'s 5...a6 mainly control?'),
    choices: [
      { text: T('b5：阻止白马或白象跳到 b5', 'b5: no white knight or bishop can land there'), correct: true, feedback: T('对。…a6 还为 …b5 做了准备。', 'Right. It also prepares ...b5.') },
      { text: T('d5：防止白马占据中心', 'd5: to stop a knight landing in the centre'), feedback: T('d5 由 …e5、…Be6 来控制，不是 …a6。', 'd5 is covered by ...e5 and ...Be6, not by ...a6.') },
      { text: T('a5：为车打开 a 线', 'a5: to open the a-file for the rook'), feedback: T('…a6 不是为了开 a 线。', '...a6 is not about opening the a-file.') },
    ],
  },
  reviewPrompts: [
    T('开放西西里中 3...cxd4 之后，双方各自得到了什么？', 'After 3...cxd4 in the Open Sicilian, what has each side gained?'),
    T('写出史密斯-莫拉陷阱的关键三步，并说明 Ng5+ 为什么既是将军又是闪击。', 'Write the three key moves of the Smith-Morra trap and explain why Ng5+ is both a check and a discovered attack.'),
    T('英国式进攻中，双方分别在哪一翼进攻？为什么时间如此重要？', 'In the English Attack, where does each side attack, and why is time so important?'),
  ],
}

const french: OpeningLessonData = {
  id: 'french', eco: 'C02', bookName: 'French Defense: Advance Variation, Main Line', side: 'b', classic: 'alekhine-nimzowitsch-1930',
  title: T('法兰西防御：封闭的兵链', 'The French Defence: the locked pawn chain'),
  summary: T('黑方用 …e6、…d5 挑战 e4。推进变例中兵链锁住了中心，双方都要攻击对方兵链的“根部”。', 'Black challenges e4 with ...e6 and ...d5. In the Advance Variation the pawn chains lock the centre and both sides attack the base of the opponent\'s chain.'),
  ideas: [
    { title: T('兵链和它的根', 'Pawn chains and their base'), body: T('3.e5 之后，白兵 d4-e5 和黑兵 e6-d5 互相咬住。兵链最脆弱的地方是根部：白方的根是 d4，黑方的根是 e6。黑方用 …c5 攻击 d4，以后还可能用 …f6 攻击 e5；白方用 c3 保护 d4。', 'After 3.e5 White\'s d4-e5 chain and Black\'s e6-d5 chain are locked together. A chain is weakest at its base: White\'s is d4, Black\'s is e6. Black hits d4 with ...c5 and later perhaps e5 with ...f6; White supports d4 with c3.') },
    { title: T('坏象问题', 'The bad bishop'), body: T('黑方的 c8 象被自己的 e6、d5 兵挡住，在法兰西防御中经常是最难出动的子。黑方常用 …Bd7 加 …Bb5 交换它，或者等兵链打开后再出动。', 'Black\'s c8 bishop is shut in by its own pawns on e6 and d5 and is often the hardest piece to develop in the French. Black frequently trades it with ...Bd7 and ...Bb5, or waits until the chain opens.') },
    { title: T('同时攻击 d4', 'Piling up on d4'), body: T('推进变例里黑方集中火力攻击 d4：…c5、…Nc6、…Qb6，有时还 …Nge7-f5。白方用 Nf3、c3、Be2 或 a3、b4 来保护或转移。只要 d4 守住，白方在王翼有空间优势。', 'In the Advance Black piles up on d4 with ...c5, ...Nc6, ...Qb6 and sometimes ...Nge7-f5. White holds it with Nf3, c3 and Be2, or gains queenside space with a3 and b4. As long as d4 holds, White has more space on the kingside.') },
  ],
  plans: {
    white: T('c3、Nf3 守住 d4；a3、b4 在后翼扩张；以后在王翼利用 e5 兵的空间进攻。', 'Hold d4 with c3 and Nf3; expand with a3 and b4; later use the space the e5 pawn gives on the kingside.'),
    black: T('…c5、…Nc6、…Qb6 攻击 d4；…c4 锁住后翼后再 …Na5-b3 或 …f6 打击 e5；把 c8 象交换掉。', 'Hit d4 with ...c5, ...Nc6 and ...Qb6; after ...c4 locks the queenside, use ...Na5-b3 or ...f6 against e5; trade off the c8 bishop.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['e6', '法兰西防御：先准备 …d5，而不是对称地走 …e5。', 'The French: prepares ...d5 instead of mirroring with ...e5.'],
    ['d4', '白方建立两兵中心。', 'White builds a two-pawn centre.'],
    ['d5', '黑方挑战 e4，迫使白方做出决定。', 'Black challenges e4 and makes White decide.'],
    ['e5', '推进变例：白方抢占空间，锁住中心。', 'The Advance Variation: White grabs space and locks the centre.'],
    ['c5', '立即攻击白兵链的根部 d4。', 'Black hits the base of White\'s chain, d4, at once.'],
    ['c3', '用兵保护 d4，保持兵链完整。', 'Supports d4 with a pawn and keeps the chain intact.'],
    ['Nc6', '第二个攻击 d4 的子。', 'A second attacker on d4.'],
    ['Nf3', '白方用马保护 d4。', 'The knight defends d4.'],
    ['Qb6', '第三个攻击者，同时攻击 b2 兵。', 'A third attacker on d4, which also hits b2.'],
    ['a3', '主线：准备 b4 在后翼抢空间，并让 c1 象以后能出动。', 'The main line: prepares b4 to gain queenside space and lets the c1 bishop come out later.'],
  ),
  traps: [
    {
      id: 'milner-barry-queen', title: T('米尔纳-巴里弃兵：…Qxd4?? Bb5+ 闪击丢后', 'Milner-Barry Gambit: ...Qxd4?? Bb5+ wins the queen'),
      san: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+ Ke7 Qxd4', mistake: 15, outcome: 'material', gain: 5,
      why: T('9.Bb5+! 象离开 d3 时将军，同时打开了 d1 后到 d4 的 d 线。黑方应将以后，白后吃掉 d4 上的黑后。', '9.Bb5+! The bishop leaves d3 with check and opens the d-file from the queen on d1 to d4. Once Black answers the check, White takes the queen.'),
      better: { at: 13, san: 'Bd7', note: T('7...Bd7 是正常走法：先封住 b5，再考虑吃 d4 兵。', '7...Bd7 is the normal move: cover b5 first and only then think about taking on d4.') },
    },
  ],
  quiz: {
    prompt: T('推进变例中，黑方应该攻击白兵链的哪个部分？', 'In the Advance Variation, which part of White\'s pawn chain should Black attack?'),
    choices: [
      { text: T('根部 d4：用 …c5、…Nc6、…Qb6', 'Its base, d4, with ...c5, ...Nc6 and ...Qb6'), correct: true, feedback: T('对。根部一旦被拆，整个兵链就失去支撑。', 'Right. Once the base goes, the whole chain loses its support.') },
      { text: T('顶端 e5：用 …Qc7 直接吃', 'Its head, e5, by taking it with ...Qc7'), feedback: T('e5 有很多保护，直接攻击不划算；…f6 有时可以，但主要目标是 d4。', 'e5 is well defended; ...f6 sometimes works, but the main target is d4.') },
      { text: T('完全不攻击，等白方犯错', 'Nothing: wait for White to go wrong'), feedback: T('不对。被动等待会让白方在王翼从容进攻。', 'No. Waiting lets White attack on the kingside in comfort.') },
    ],
  },
  reviewPrompts: [
    T('画出推进变例中双方的兵链，标出各自的根部。', 'Draw both pawn chains in the Advance Variation and mark each base.'),
    T('为什么说 c8 象是法兰西防御中的“坏象”？黑方怎样处理它？', 'Why is the c8 bishop the "bad bishop" of the French, and how does Black deal with it?'),
    T('写出米尔纳-巴里陷阱中 Bb5+ 之前的局面，说明 d 线是怎样被打开的。', 'Write the position before Bb5+ in the Milner-Barry trap and explain how the d-file opens.'),
  ],
}

const caroKann: OpeningLessonData = {
  id: 'caro-kann', eco: 'B19', bookName: 'Caro-Kann Defense: Classical Variation, Spassky Variation', side: 'b', classic: 'reti-tartakower-1910',
  title: T('卡罗-康恩防御：先出象，再锁兵', 'The Caro-Kann: bishop out first, then the pawns'),
  summary: T('黑方用 …c6 支持 …d5，在走 …e6 之前把 c8 象出动，避免法兰西防御的坏象问题。', 'Black supports ...d5 with ...c6 and develops the c8 bishop before playing ...e6, avoiding the French bad-bishop problem.'),
  ideas: [
    { title: T('和法兰西防御的区别', 'How it differs from the French'), body: T('卡罗-康恩同样挑战 e4，但用 …c6 而不是 …e6 支撑 …d5。这样 c8 象的斜线保持畅通，黑方可以先 …Bf5，再走 …e6 加固。代价是 c6 兵占住了 b8 马最自然的格子，黑方出子稍慢。', 'Like the French, the Caro-Kann challenges e4, but it supports ...d5 with ...c6 instead of ...e6. The c8 bishop\'s diagonal stays open, so Black can play ...Bf5 first and ...e6 afterwards. The cost is that c6 takes the b8 knight\'s natural square, so Black develops a little more slowly.') },
    { title: T('古典变例：被追赶的象', 'The Classical: a bishop on the run'), body: T('4...Bf5 之后，白方用 Ng3 赶象，再用 h4、h5 推兵把象逼到 h7。白方在王翼抢到空间，但 h 兵也走远了，所以白方以后常长易位。黑方的象虽然被赶，但最终在 h7 依然控制着 b1-h7 斜线。', 'After 4...Bf5 White chases the bishop with Ng3 and pushes h4 and h5 to drive it to h7. White gains kingside space but the h-pawn has gone far, so White often castles long later. The bishop has been chased, yet from h7 it still controls the b1-h7 diagonal.') },
    { title: T('d6 格的危险', 'The danger on d6'), body: T('如果黑方走 …Nd7 而白方有 Qe2，那么 d6 格就成了陷阱：黑方一走 …Ngf6，白马跳 d6 就是闷杀，因为 e7 兵挡住了黑王，e 线被白后控制。所以在 …Nd7 体系里，要先走 …Ndf6 或 …e6。', 'If Black has played ...Nd7 and White has Qe2, d6 becomes a trap: after ...Ngf6 the knight jump to d6 is a smothered mate, because the e7 pawn boxes in the king and the queen controls the e-file. In the ...Nd7 lines Black plays ...Ndf6 or ...e6 first.') },
  ],
  plans: {
    white: T('Ng3、h4、h5 赶象抢空间；Bd3 交换黑方好象；Qc2 或 Bd2 后长易位，在中心和王翼施压。', 'Chase the bishop and gain space with Ng3, h4 and h5; trade it with Bd3; castle long after Qc2 or Bd2 and press in the centre and on the kingside.'),
    black: T('…Bf5、…e6、…Nd7、…Ngf6，然后 …Be7 或 …Bd6 加短易位或长易位；以后 …c5 打击 d4。', 'Play ...Bf5, ...e6, ...Nd7 and ...Ngf6, then ...Be7 or ...Bd6 and castle; later strike at d4 with ...c5.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['c6', '卡罗-康恩：为 …d5 做准备，同时不挡住 c8 象。', 'The Caro-Kann: prepares ...d5 without blocking the c8 bishop.'],
    ['d4', '白方建立两兵中心。', 'White builds a two-pawn centre.'],
    ['d5', '黑方挑战 e4。', 'Black challenges e4.'],
    ['Nc3', '白方用马保护 e4。', 'White defends e4 with the knight.'],
    ['dxe4', '黑方交换中心兵。', 'Black trades in the centre.'],
    ['Nxe4', '白马吃回，占据中心。', 'The knight recaptures and stands in the centre.'],
    ['Bf5', '古典变例：在走 …e6 之前把象出动，同时攻击白马。', 'The Classical: the bishop comes out before ...e6 and hits the knight.'],
    ['Ng3', '白马让开，同时反过来攻击 f5 象。', 'The knight steps aside and attacks the f5 bishop in turn.'],
    ['Bg6', '象退到 g6，保持在同一条斜线上。', 'The bishop drops to g6, staying on the same diagonal.'],
    ['h4', '白方威胁 h5 困住黑象。', 'White threatens h5, trying to trap the bishop.'],
    ['h6', '给象留出 h7 的退路。', 'Makes room for the bishop on h7.'],
    ['Nf3', '出马，准备 h5。', 'Develops, preparing h5.'],
    ['Nd7', '黑方控制 e5，阻止白马跳到 e5 攻击象。', 'Black controls e5 so no knight can jump there to hit the bishop.'],
    ['h5', '白方抢占王翼空间。', 'White grabs kingside space.'],
    ['Bh7', '象退到 h7，仍然瞄准 b1-h7 斜线。接下来黑方 …e6、…Ngf6。', 'The bishop retreats to h7, still on the b1-h7 diagonal. Next come ...e6 and ...Ngf6.'],
  ),
  traps: [
    {
      id: 'nd6-smothered', title: T('d6 闷杀：…Ngf6?? Nd6#', 'Smothered on d6: ...Ngf6?? Nd6#'),
      san: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#', mistake: 9, outcome: 'mate',
      why: T('6.Nd6#！马将军，而 e7 兵挡住了黑王的路。黑王不能走 d7（自己的马在 d7），也不能吃马（e 线被白后控制，exd6 又不可能，因为 e7 兵被 e2 后牵制）。', '6.Nd6#! The knight gives check and the e7 pawn blocks the king. The king cannot go to d7 (its own knight is there), and ...exd6 is illegal because the e7 pawn is pinned by the queen on e2.'),
      better: { at: 9, san: 'Ndf6', note: T('5...Ndf6 或 5...e6 都可以，关键是不让 d6 格既没人保护又能将军。', '5...Ndf6 or 5...e6 both work; the point is to stop a knight check on d6 that nothing can answer.') },
    },
  ],
  quiz: {
    prompt: T('卡罗-康恩相比法兰西防御的主要优点是什么？', 'What is the main advantage of the Caro-Kann over the French?'),
    choices: [
      { text: T('c8 象可以在 …e6 之前出动', 'The c8 bishop can develop before ...e6'), correct: true, feedback: T('对。这避免了法兰西防御中的坏象问题。', 'Right. It avoids the French bad-bishop problem.') },
      { text: T('黑方的出子比白方更快', 'Black develops faster than White'), feedback: T('不对。…c6 占了马的格子，出子其实稍慢。', 'No. ...c6 takes the knight\'s square, so development is a little slower.') },
      { text: T('黑方可以马上长易位', 'Black can castle long at once'), feedback: T('这不是它的主要特点。', 'That is not its main point.') },
    ],
  },
  reviewPrompts: [
    T('写出古典变例中白方赶象的三步，并说明黑方为什么要走 …h6。', 'Write White\'s three bishop-chasing moves in the Classical and explain why Black plays ...h6.'),
    T('摆出 d6 闷杀的局面，说明 …exd6 为什么不合法。', 'Set up the d6 smothered mate and explain why ...exd6 is illegal.'),
    T('卡罗-康恩里 …Nd7 的作用是什么？它又带来了什么风险？', 'What does ...Nd7 do in the Caro-Kann, and what risk does it bring?'),
  ],
}

const scandinavian: OpeningLessonData = {
  id: 'scandinavian', eco: 'B01', bookName: 'Scandinavian Defense: Classical Variation', side: 'b', classic: 'steinitz-mongredien-1862',
  title: T('斯堪的纳维亚防御：后过早出动的代价', 'The Scandinavian: what an early queen costs'),
  summary: T('黑方第一步就换掉 e4，但后被拉到中心，白方可以一边出子一边赶后，赢得时间。', 'Black trades off e4 on move one, but the queen is drawn into the centre and White gains time by developing with threats against it.'),
  ideas: [
    { title: T('先手与时间', 'Tempo: time in the opening'), body: T('开局里每一步都是“时间”。如果你走一步出子，同时攻击对方的后，对方就得花一步把后挪开，你等于多走了一步。斯堪的纳维亚防御的主题正是这个：2...Qxd5 之后 3.Nc3 出马并赶后，黑后要再走一步。', 'In the opening every move is time. If you develop a piece and attack the enemy queen in the same move, the opponent must spend a move moving the queen, so you have effectively gained a move. That is the theme of the Scandinavian: after 2...Qxd5, 3.Nc3 develops and hits the queen, so the queen must move again.') },
    { title: T('后去 a5', 'The queen on a5'), body: T('3...Qa5 是最常见的选择：后离开中心，躲开白方出子时的攻击，同时牵制 c3 马（a5-e1 斜线）。之后黑方 …Nf6、…c6、…Bf5，阵型很像卡罗-康恩，但后已经提前出动。', '3...Qa5 is the most popular choice: the queen leaves the centre, keeps out of the way of White\'s developing moves and pins the c3 knight along the a5-e1 diagonal. Then Black plays ...Nf6, ...c6 and ...Bf5, a set-up like the Caro-Kann but with the queen already out.') },
    { title: T('f7 依然是弱点', 'f7 is still the weak point'), body: T('如果黑后退回 d8，它就不再控制第五横线。此时黑象若过早 …Bg4 牵制 f3 马，白方可以 Bxf7+ 再马将军，同时用后吃掉 g4 象。同样的 f7 手段也出现在西西里和菲利多尔中。', 'If the queen goes back to d8, it no longer covers the fifth rank. Then an early ...Bg4 pinning the f3 knight allows Bxf7+ followed by a knight check that uncovers the queen against g4. The same f7 trick appears in the Sicilian and the Philidor.') },
  ],
  plans: {
    white: T('Nc3 赶后，d4、Nf3、Bc4、Bd2 快速出子；利用出子领先，在中心或用 Ne5、g4 等手段施压。', 'Chase the queen with Nc3, develop fast with d4, Nf3, Bc4 and Bd2, and use the lead in development in the centre or with ideas like Ne5 and g4.'),
    black: T('…Qa5、…Nf6、…Bf5、…c6、…e6，然后 …Nbd7、…Bb4 或 …Be7 加易位；阵型稳固，耐心等待白方过度进攻。', 'Play ...Qa5, ...Nf6, ...Bf5, ...c6 and ...e6, then ...Nbd7, ...Bb4 or ...Be7 and castle; the set-up is solid, so wait for White to overreach.'),
  },
  line: L(
    ['e4', '白方占据中心。', 'White takes the centre.'],
    ['d5', '斯堪的纳维亚防御：马上攻击 e4。', 'The Scandinavian: Black attacks e4 at once.'],
    ['exd5', '白方吃兵。', 'White takes the pawn.'],
    ['Qxd5', '黑后吃回，但现在后站在中心，容易被攻击。', 'The queen recaptures, but now it stands in the centre where it can be hit.'],
    ['Nc3', '一边出子一边赶后：白方赢得一步。', 'Develops with a threat to the queen: White gains a tempo.'],
    ['Qa5', '后躲到 a5，并牵制 c3 马。', 'The queen steps aside to a5 and pins the c3 knight.'],
    ['d4', '白方占据中心，打开 c1 象的线路。', 'White takes the centre and opens the c1 bishop.'],
    ['Nf6', '出马，控制 e4 和 d5。', 'Develops and controls e4 and d5.'],
    ['Nf3', '出马，准备易位。', 'Develops and prepares castling.'],
    ['Bf5', '古典变例：在 …e6 之前把象出动，和卡罗-康恩的想法一样。', 'The Classical: the bishop comes out before ...e6, the same idea as in the Caro-Kann.'],
  ),
  traps: [
    {
      id: 'scandi-f7', title: T('后退 d8 后的 …Bg4?：Bxf7+ 和 Ne5+', 'With the queen on d8, ...Bg4? runs into Bxf7+ and Ne5+'),
      san: 'e4 d5 exd5 Qxd5 Nc3 Qd8 Bc4 Nf6 Nf3 Bg4 Bxf7+ Kxf7 Ne5+ Ke8 Nxg4 Nxg4 Qxg4', mistake: 9, outcome: 'material', gain: 1,
      why: T('6.Bxf7+! Kxf7 7.Ne5+ 马将军，同时打开 d1 后到 g4 的斜线。黑王走开后 8.Nxg4，兑换之后白方净多一个兵，黑王失去易位权。', '6.Bxf7+! Kxf7 7.Ne5+ checks and opens the queen\'s diagonal from d1 to g4. After the king moves, 8.Nxg4 and the trades leave White a pawn up, with the black king unable to castle.'),
      better: { at: 9, san: 'Bf5', note: T('5...Bf5 或 5...c6、5...e6，先不要用象牵制 f3 马。', '5...Bf5, 5...c6 or 5...e6: do not pin the f3 knight with the bishop yet.') },
    },
  ],
  quiz: {
    prompt: T('3.Nc3 为什么被认为是“赢得一步”的走法？', 'Why does 3.Nc3 gain a tempo?'),
    choices: [
      { text: T('它出子的同时攻击黑后，黑方必须再花一步移动后', 'It develops and attacks the queen, so Black must spend another move on the queen'), correct: true, feedback: T('对。这就是先手的意思。', 'Right. That is what gaining a tempo means.') },
      { text: T('它保护了 e4 兵', 'It protects the e4 pawn'), feedback: T('e4 兵已经被换掉了。', 'The e4 pawn is already gone.') },
      { text: T('它为白方易位做准备', 'It prepares castling'), feedback: T('Nc3 对短易位没有帮助。', 'Nc3 does nothing for kingside castling.') },
    ],
  },
  reviewPrompts: [
    T('用自己的话解释“先手”（tempo），并在斯堪的纳维亚防御里找出白方赢得先手的一步。', 'Explain "tempo" in your own words and find the move where White gains one in the Scandinavian.'),
    T('3...Qa5 之后，黑后牵制了哪个白子？牵制到哪里？', 'After 3...Qa5, which white piece is pinned, and against what?'),
    T('为什么后在 a5 时 Bxf7+ 加 Ne5+ 的手段不成立，后在 d8 时却成立？', 'Why does the Bxf7+ and Ne5+ trick fail with the queen on a5 but work with it on d8?'),
  ],
}

const qgd: OpeningLessonData = {
  id: 'qgd', eco: 'D63', bookName: 'Queen\'s Gambit Declined: Orthodox Defense, Main Line', side: 'b', classic: 'pillsbury-tarrasch-1895',
  title: T('后翼弃兵拒绝：守住 d5 的古典中心', 'The Queen\'s Gambit Declined: holding d5'),
  summary: T('白方用 c4 攻击 d5，黑方用 …e6 稳稳守住中心。局面坚固，比的是谁能更好地解放自己的子力。', 'White hits d5 with c4 and Black holds the centre with ...e6. The position is solid; the question is who frees their pieces better.'),
  ideas: [
    { title: T('“弃兵”其实不是真的弃', 'Not really a gambit'), body: T('2.c4 叫后翼弃兵，但黑方如果吃 c4，白方通常能用 e3 加 Bxc4 吃回。所以它更像是用侧翼兵攻击中心：白方想把黑方 d5 兵引开，让自己的 e4 更容易实现。', '2.c4 is called a gambit, but if Black takes, White usually wins the pawn back with e3 and Bxc4. It is really a wing pawn attacking the centre: White wants to lure the d5 pawn away so that e4 becomes easier.') },
    { title: T('拒绝：…e6 和被关住的象', 'Declining with ...e6, and the shut-in bishop'), body: T('2...e6 让 d5 兵一直有兵保护，但同时挡住了 c8 象。后翼弃兵拒绝的大部分计划都围绕这个象：黑方要找时机走 …c5 或 …e5 打开局面，或者用 …b6、…Bb7 把它放到长斜线上。', '2...e6 keeps d5 protected by a pawn but blocks the c8 bishop. Most QGD plans revolve around that bishop: Black looks for the moment to free the game with ...c5 or ...e5, or puts it on the long diagonal with ...b6 and ...Bb7.') },
    { title: T('正统防御的结构', 'The Orthodox set-up'), body: T('白方 Bg5 牵制 f6 马，加强对 d5 的压力；黑方 …Be7 解除牵制，…O-O、…Nbd7、…c6 稳固阵地。之后黑方常走 …dxc4 再 …Nd5 交换子力，减轻空间不足的问题。少子的局面对空间小的一方更有利。', 'White pins the f6 knight with Bg5 to add pressure on d5; Black breaks the pin with ...Be7 and consolidates with ...O-O, ...Nbd7 and ...c6. Later Black often plays ...dxc4 and ...Nd5 to trade pieces, because fewer pieces suit the side with less space.') },
  ],
  plans: {
    white: T('Nc3、Bg5、e3、Nf3、Rc1，在 c 线施压；有时 cxd5 后用少数兵进攻（b4、b5）攻击黑方后翼兵。', 'Play Nc3, Bg5, e3, Nf3 and Rc1 to press on the c-file; sometimes take on d5 and launch the minority attack (b4-b5) against Black\'s queenside pawns.'),
    black: T('…Be7、…O-O、…Nbd7、…c6，然后 …dxc4 加 …Nd5 交换子力，或者走 …c5、…e5 解放 c8 象。', 'Play ...Be7, ...O-O, ...Nbd7 and ...c6, then trade pieces with ...dxc4 and ...Nd5, or free the c8 bishop with ...c5 or ...e5.'),
  },
  line: L(
    ['d4', '后兵开局：d4 兵有后保护，比 e4 更稳。', 'The queen\'s pawn opening: d4 is protected by the queen, so it is steadier than e4.'],
    ['d5', '黑方对称地占据中心。', 'Black takes an equal share of the centre.'],
    ['c4', '后翼弃兵：用侧翼兵攻击 d5。', 'The Queen\'s Gambit: a wing pawn attacks d5.'],
    ['e6', '拒绝弃兵：用兵保护 d5，代价是挡住 c8 象。', 'Declined: d5 is protected by a pawn, at the cost of blocking the c8 bishop.'],
    ['Nc3', '第二个攻击 d5 的子。', 'A second attacker on d5.'],
    ['Nf6', '出马保护 d5。', 'Develops and defends d5.'],
    ['Bg5', '牵制 f6 马，间接加强对 d5 的压力。', 'Pins the f6 knight and adds indirect pressure on d5.'],
    ['Be7', '解除牵制，同时准备易位。', 'Breaks the pin and prepares castling.'],
    ['e3', '打开 f1 象的线路，巩固 d4。', 'Opens the f1 bishop\'s diagonal and firms up d4.'],
    ['O-O', '黑方先把王放到安全的地方。', 'Black puts the king in safety first.'],
    ['Nf3', '出马，准备易位。', 'Develops and prepares castling.'],
    ['Nbd7', '正统防御：马到 d7，准备 …c5 或 …e5。', 'The Orthodox Defence: the knight goes to d7, preparing ...c5 or ...e5.'],
    ['Rc1', '车到 c 线：如果以后 c 线打开，车就已经就位。', 'The rook goes to the c-file, ready for when it opens.'],
    ['c6', '加固 d5，挡住 c 线，并为 …dxc4 加 …Nd5 做准备。', 'Supports d5, blunts the c-file and prepares ...dxc4 and ...Nd5.'],
  ),
  traps: [
    {
      id: 'elephant', title: T('大象陷阱：Nxd5?? 反被抽子', 'The Elephant Trap: Nxd5?? loses a piece'),
      san: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8', mistake: 10, outcome: 'material', gain: 2,
      why: T('6...Nxd5! 白方以为 f6 马被牵制，但 7.Bxd8 Bb4+! 将军，白方只能用后挡；8.Qd2 Bxd2+ 9.Kxd2 Kxd8。白方后换后之后少了一个马。', '6...Nxd5! White thinks the f6 knight is pinned, but after 7.Bxd8 Bb4+! the only block is 8.Qd2, and 8...Bxd2+ 9.Kxd2 Kxd8 leaves White a knight down after the queen trade.'),
      better: { at: 10, san: 'e3', note: T('6.e3 正常出子。看到“被牵制”的马时，先检查对方能不能用将军打破牵制。', '6.e3 is normal development. Before relying on a pin, check whether the opponent can break it with a check.') },
    },
  ],
  quiz: {
    prompt: T('后翼弃兵拒绝中，黑方最大的长期问题是什么？', 'What is Black\'s main long-term problem in the Queen\'s Gambit Declined?'),
    choices: [
      { text: T('c8 象被 e6 兵挡住，需要 …c5、…e5 或 …b6 来解放', 'The c8 bishop is blocked by e6 and needs ...c5, ...e5 or ...b6 to come alive'), correct: true, feedback: T('对。几乎所有黑方计划都围绕这个象。', 'Right. Almost every Black plan revolves around that bishop.') },
      { text: T('黑王无法易位', 'The black king cannot castle'), feedback: T('不对，黑方很早就能短易位。', 'No, Black castles early without trouble.') },
      { text: T('d5 兵一定会丢', 'The d5 pawn is bound to fall'), feedback: T('不对，…e6 和 …c6 让 d5 非常坚固。', 'No, ...e6 and ...c6 make d5 very solid.') },
    ],
  },
  reviewPrompts: [
    T('为什么说后翼弃兵“不是真正的弃兵”？如果黑方吃 c4，白方怎样吃回？', 'Why is the Queen\'s Gambit not a real gambit? If Black takes on c4, how does White win the pawn back?'),
    T('写出大象陷阱的关键几步，说明白方“牵制”的想法哪里错了。', 'Write the key moves of the Elephant Trap and say what was wrong with White\'s idea of the pin.'),
    T('正统防御中黑方为什么愿意交换子力？', 'Why is Black happy to trade pieces in the Orthodox Defence?'),
  ],
}

const slav: OpeningLessonData = {
  id: 'slav', eco: 'D19', bookName: 'Slav Defense: Czech Variation, Dutch Variation', side: 'b',
  title: T('斯拉夫防御与后翼弃兵接受：c4 兵不是用来守的', 'The Slav and the Queen\'s Gambit Accepted: c4 is not yours to keep'),
  summary: T('斯拉夫用 …c6 保护 d5，同时让 c8 象自由出动。吃掉的 c4 兵通常要还，硬守只会吃亏。', 'The Slav defends d5 with ...c6 and keeps the c8 bishop free. A pawn taken on c4 usually has to go back; trying to keep it costs more.'),
  ideas: [
    { title: T('…c6 而不是 …e6', '...c6 instead of ...e6'), body: T('斯拉夫防御用 …c6 保护 d5，和卡罗-康恩的思路一样：c8 象的斜线保持畅通，可以走到 f5 或 g4。缺点是 c6 兵占住了 b8 马的格子，黑方在后翼的发展会慢一点。', 'The Slav defends d5 with ...c6, the same idea as the Caro-Kann: the c8 bishop\'s diagonal stays open and it can go to f5 or g4. The drawback is that c6 takes the b8 knight\'s square, so Black is slower on the queenside.') },
    { title: T('吃 c4 再还回去', 'Take on c4, then give it back'), body: T('在捷克变例中黑方 …dxc4 吃兵，白方 a4 阻止 …b5 保兵；黑方利用这段时间 …Bf5、…e6，白方再 Bxc4 吃回。兵数平衡，但黑象已经活跃地出到 f5。', 'In the Czech Variation Black takes with ...dxc4, White plays a4 to stop ...b5 from holding it, and Black uses the time for ...Bf5 and ...e6 before White recaptures with Bxc4. Material is level, but Black\'s bishop is already active on f5.') },
    { title: T('硬守多兵的下场', 'What happens if you cling to the pawn'), body: T('在后翼弃兵接受里，如果黑方用 …b5、…c6 硬守 c4 兵，白方 a4 加 axb5 会拆掉兵链，再用 Qf3 沿长斜线攻击 a8 车。教训是：在 c4 多出来的兵，通常不值得用后翼兵形去换。', 'In the Queen\'s Gambit Accepted, if Black tries to hold c4 with ...b5 and ...c6, a4 and axb5 break the chain and Qf3 then hits the a8 rook along the long diagonal. The lesson: an extra pawn on c4 is rarely worth wrecking the queenside pawns for.') },
  ],
  plans: {
    white: T('Nf3、Nc3、e3 或 a4 后 Bxc4 吃回兵；之后争取 e4 推进，或者在中心用 Nh4、Qe2 施压。', 'Play Nf3, Nc3 and e3, or a4 and Bxc4 to regain the pawn; then aim for e4, or press in the centre with ideas like Nh4 and Qe2.'),
    black: T('…c6、…Nf6、…dxc4、…Bf5、…e6、…Bb4、…Nbd7、…O-O，子力出动顺畅；在时机成熟时用 …c5 或 …e5 打击中心。', 'Play ...c6, ...Nf6, ...dxc4, ...Bf5, ...e6, ...Bb4, ...Nbd7 and ...O-O for smooth development, then hit the centre with ...c5 or ...e5.'),
  },
  line: L(
    ['d4', '后兵开局。', 'The queen\'s pawn opening.'],
    ['d5', '黑方占据中心。', 'Black takes the centre.'],
    ['c4', '后翼弃兵。', 'The Queen\'s Gambit.'],
    ['c6', '斯拉夫防御：用 c 兵保护 d5，不挡住 c8 象。', 'The Slav: the c-pawn defends d5 without blocking the c8 bishop.'],
    ['Nf3', '出马控制 e5。', 'Develops and controls e5.'],
    ['Nf6', '出马保护 d5。', 'Develops and defends d5.'],
    ['Nc3', '第三个攻击 d5 的子。', 'A third attacker on d5.'],
    ['dxc4', '捷克变例：黑方吃兵，准备用 …b5 守住它。', 'The Czech Variation: Black takes and threatens to hold it with ...b5.'],
    ['a4', '阻止 …b5，保证以后能吃回 c4。', 'Stops ...b5 so White can win c4 back later.'],
    ['Bf5', '黑方利用这一步把象出到 f5。', 'Black uses the time to develop the bishop to f5.'],
    ['e3', '打开 f1 象的线路，准备 Bxc4。', 'Opens the f1 bishop\'s diagonal, ready for Bxc4.'],
    ['e6', '黑象已经出去，现在 …e6 不会关住任何子。', 'With the bishop already out, ...e6 shuts nothing in.'],
    ['Bxc4', '白方吃回兵，物质平衡。', 'White wins the pawn back; material is level.'],
    ['Bb4', '黑象牵制 c3 马，阻止白方马上 e4。', 'The bishop pins the c3 knight and stops an immediate e4.'],
    ['O-O', '白方易位。双方出子都很顺畅。', 'White castles. Both sides have developed smoothly.'],
  ),
  traps: [
    {
      id: 'qga-long-diagonal', title: T('后翼弃兵接受：…cxb5?? Qf3 沿长斜线抽子', 'Queen\'s Gambit Accepted: ...cxb5?? Qf3 hits the long diagonal'),
      san: 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3 Nc6 Qxc6+ Bd7 Qe4', mistake: 9, outcome: 'material', gain: 2,
      why: T('6.Qf3! 沿 f3-a8 长斜线攻击 a8 车。黑方用 …Nc6 挡住，白后就吃掉 c6 马还将军（d7 已经空了），然后安全退回。黑方丢了一个马。', '6.Qf3! attacks the a8 rook along the f3-a8 diagonal. If ...Nc6 blocks, the queen takes the knight with check (d7 is empty) and then retreats safely. Black is a knight down.'),
      better: { at: 5, san: 'Nf6', note: T('真正的错误是 3...b5?。正常的走法是 3...Nf6 或 3...e5，接受白方迟早会吃回 c4 兵。', 'The real mistake was 3...b5?. Normal is 3...Nf6 or 3...e5, accepting that White will win c4 back.') },
    },
  ],
  quiz: {
    prompt: T('捷克变例中白方为什么走 a4？', 'Why does White play a4 in the Czech Variation?'),
    choices: [
      { text: T('阻止 …b5 守住 c4 兵，保证能吃回', 'To stop ...b5 holding the c4 pawn, so White can win it back'), correct: true, feedback: T('对。代价是 b4 格变弱，黑方常用 …Bb4 占据它。', 'Right. The cost is a weak b4 square, which Black often occupies with ...Bb4.') },
      { text: T('准备用车沿 a 线进攻', 'To prepare a rook attack down the a-file'), feedback: T('a 线并没有打开，这不是主要原因。', 'The a-file is not open; that is not the reason.') },
      { text: T('给白王准备一个逃跑格', 'To give the white king an escape square'), feedback: T('a4 和白王的安全无关。', 'a4 has nothing to do with king safety.') },
    ],
  },
  reviewPrompts: [
    T('比较斯拉夫防御和后翼弃兵拒绝：两者如何保护 d5？各自的 c8 象怎么出动？', 'Compare the Slav with the QGD: how does each defend d5, and how does each develop the c8 bishop?'),
    T('写出后翼弃兵接受陷阱中 Qf3 之后黑方的应对和白方的得子过程。', 'Write how play goes after Qf3 in the QGA trap and how White wins a piece.'),
    T('主线里黑方 …Bb4 牵制了哪个子？它阻止了白方哪一步？', 'In the main line, what does ...Bb4 pin, and which White move does it prevent?'),
  ],
}

const kingsIndian: OpeningLessonData = {
  id: 'kings-indian', eco: 'E97', bookName: 'King\'s Indian Defense: Orthodox Variation, Aronin-Taimanov Defense', side: 'b',
  title: T('古印度防御：先让出中心，再从侧面打击', 'The King\'s Indian: give up the centre, then strike'),
  summary: T('黑方先把王藏好，让白方建立大中心，再用 …e5 或 …c5 反击。中心封闭后，双方在不同翼展开进攻。', 'Black castles first, lets White build a big centre and then hits it with ...e5 or ...c5. Once the centre locks, each side attacks on its own wing.'),
  ideas: [
    { title: T('超现代思想', 'The hypermodern idea'), body: T('古典思想说要用兵占据中心；超现代思想说也可以先用子力从远处控制中心，等对方的中心兵走出来后再攻击它。古印度防御就是这样：黑方用 g7 象和 f6 马盯着 e5 和 d4，先易位，再用 …e5 打击。', 'The classical view says occupy the centre with pawns; the hypermodern view says you may control it from a distance with pieces and attack the enemy pawns once they have advanced. The King\'s Indian works like that: the g7 bishop and f6 knight watch e5 and d4, Black castles, and only then strikes with ...e5.') },
    { title: T('先易位，再 …e5', 'Castle first, then ...e5'), body: T('走子顺序很重要。如果黑方还没易位就走 …e5，白方可以 dxe5 dxe5 Qxd8+ Kxd8 换后，黑王失去易位权，只能留在中心。所以主线中黑方先 …O-O，等白方换后时用车吃回。', 'Move order matters. If Black plays ...e5 before castling, White can trade queens with dxe5 dxe5 Qxd8+ Kxd8, and the black king loses the right to castle. That is why the main line castles first, so a queen trade is met by a rook recapture.') },
    { title: T('封闭中心与两翼进攻', 'A locked centre and wing attacks'), body: T('d5 推进后中心封闭：白方在后翼用 c5、b4 推兵进攻；黑方马退 e7，准备 …Nd7（或 …Ne8）、…f5、…f4、…g5 在王翼冲兵进攻白王。这是最典型的“谁快谁赢”的局面。', 'After d5 the centre is locked: White attacks on the queenside with c5 and b4, while Black reroutes the knight to e7 and prepares ...Nd7 (or ...Ne8), ...f5, ...f4 and ...g5 for a kingside pawn storm. It is the classic race where speed decides.') },
  ],
  plans: {
    white: T('大中心 e4、d4、c4；d5 封闭后在后翼 b4、c5、Nd2-c4 推进，打开 c 线。', 'Build the big centre with e4, d4 and c4; after d5 locks it, push b4 and c5 and bring a knight to c4 to open the c-file.'),
    black: T('…Bg7、…O-O、…d6、…e5；中心封闭后 …Ne7、…Nd7、…f5、…f4、…g5，在王翼进攻。', 'Play ...Bg7, ...O-O, ...d6 and ...e5; once the centre locks, play ...Ne7, ...Nd7, ...f5, ...f4 and ...g5 and attack on the kingside.'),
  },
  line: L(
    ['d4', '后兵开局。', 'The queen\'s pawn opening.'],
    ['Nf6', '印度防御：先出马控制 e4，不马上占据中心。', 'An Indian defence: Black controls e4 with the knight instead of occupying the centre.'],
    ['c4', '白方用 c 兵争夺 d5。', 'White fights for d5 with the c-pawn.'],
    ['g6', '准备把象放到 g7 的长斜线上。', 'Prepares to put the bishop on the long diagonal at g7.'],
    ['Nc3', '出马，准备 e4。', 'Develops and prepares e4.'],
    ['Bg7', '黑象到达长斜线，从远处瞄准中心。', 'The bishop reaches the long diagonal and eyes the centre from afar.'],
    ['e4', '白方建立大中心：c4、d4、e4 三兵并列。', 'White builds the big centre: pawns on c4, d4 and e4.'],
    ['d6', '控制 e5，阻止白方 e5 推进。', 'Controls e5 and stops e5.'],
    ['Nf3', '出马，准备易位。', 'Develops and prepares castling.'],
    ['O-O', '黑方先易位，再准备打击中心。', 'Black castles first, before striking at the centre.'],
    ['Be2', '古典体系：白方稳健出子，准备短易位。', 'The Classical system: solid development, ready to castle.'],
    ['e5', '反击开始：黑方挑战 d4。', 'The counter-attack begins: Black challenges d4.'],
    ['O-O', '白方易位，不急于决定中心的结构。', 'White castles and keeps the centre flexible.'],
    ['Nc6', '加强对 d4 的压力，逼白方表态。', 'Adds pressure on d4 and makes White decide.'],
    ['d5', '白方推进封闭中心，赶走 c6 马。', 'White pushes to lock the centre and kicks the knight.'],
    ['Ne7', '马退到 e7，准备支持 …f5 在王翼进攻。', 'The knight retreats to e7, ready to support ...f5 on the kingside.'],
  ),
  traps: [
    {
      id: 'early-e5', title: T('先走 …e5 再易位：换后后王被留在中心', '...e5 before castling: the queen trade keeps the king in the centre'),
      san: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 e5 dxe5 dxe5 Qxd8+ Kxd8', mistake: 9, outcome: 'castling',
      why: T('6.dxe5! dxe5 7.Qxd8+ Kxd8：黑方不能用车吃回，只能用王，失去易位权。物质平衡，但黑王留在中心，c8 象和车的协调都变差，白方可以舒服地占据 d 线。', '6.dxe5! dxe5 7.Qxd8+ Kxd8: Black cannot recapture with a rook, only with the king, and loses the right to castle. Material is level, but the king stays in the centre, the pieces are harder to coordinate and White can take the d-file in comfort.'),
      better: { at: 9, san: 'O-O', note: T('5...O-O 先易位。这样白方换后时，黑方用 f8 车吃回，王很安全。', '5...O-O first. Then if White trades queens, the f8 rook recaptures and the king stays safe.') },
    },
  ],
  quiz: {
    prompt: T('古印度防御中黑方为什么允许白方建立 c4、d4、e4 大中心？', 'Why does Black allow White the big c4-d4-e4 centre in the King\'s Indian?'),
    choices: [
      { text: T('先藏好王，再用 …e5 或 …c5 从侧面攻击这个中心', 'To castle first and then attack the centre from the side with ...e5 or ...c5'), correct: true, feedback: T('对。这就是超现代思想：中心兵走得越远，越可能成为目标。', 'Right. That is the hypermodern idea: advanced centre pawns can become targets.') },
      { text: T('因为黑方无法阻止它', 'Because Black cannot stop it'), feedback: T('黑方可以走 …d5 阻止，但古印度选择了另一种策略。', 'Black could stop it with ...d5; the King\'s Indian chooses another strategy.') },
      { text: T('为了马上用后进攻', 'To launch an immediate queen attack'), feedback: T('不对，古印度的反击要等出子和易位完成。', 'No. The counter-attack waits until development and castling are done.') },
    ],
  },
  reviewPrompts: [
    T('用古印度防御举例，解释古典思想和超现代思想在中心问题上的区别。', 'Using the King\'s Indian, explain how the classical and hypermodern views of the centre differ.'),
    T('为什么黑方要先易位再走 …e5？写出走错次序时白方的应对。', 'Why does Black castle before ...e5? Write White\'s reply if Black gets the order wrong.'),
    T('d5 封闭中心后，双方各在哪一翼进攻？各自的关键兵是哪几个？', 'After d5 locks the centre, where does each side attack, and which pawns lead each attack?'),
  ],
}

export const openingLessonData: OpeningLessonData[] = [italian, ruyLopez, petrov, philidor, kingsGambit, sicilian, french, caroKann, scandinavian, qgd, slav, kingsIndian]

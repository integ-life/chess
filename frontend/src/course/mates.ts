import examplesData from './mates-examples.json'
import transferExamplesData from './mates-transfer-examples.json'
import { mateExercises, mateReviewExercises, type CourseQuiz } from './exercises/mates'
import type { Bilingual, DrillLine } from './pattern'
import type { MatePatternId } from '../chess/matePatterns'

export type MateLessonId = keyof typeof mateExercises

export interface MateLesson {
  id: MateLessonId
  /** Named patterns (chess/matePatterns.ts) this lesson teaches; their `lessonId` points here. */
  patterns: MatePatternId[]
  title: Bilingual
  summary: Bilingual
  explanation: { title: Bilingual; body: Bilingual }[]
  pattern: Bilingual[]
  transferNote: Bilingual
  defenseNote: Bilingual
  quiz: CourseQuiz
  reviewPrompts: Bilingual[]
}

export const mateExamples = examplesData as Record<MateLessonId, DrillLine>
export const mateTransferExamples = transferExamplesData as Record<MateLessonId, DrillLine>

type LessonProse = Omit<MateLesson, 'quiz' | 'reviewPrompts'>

const prose: LessonProse[] = [
  {
    id: 'kq-mate', patterns: ['kq-mate'],
    title: { zh: '王后杀单王', en: 'King and queen against a lone king' },
    summary: { zh: '最基本的将死：后把王赶到边上，王走上来帮忙，同时小心逼和。', en: 'The most basic mate: the queen drives the king to the edge, your king comes to help, and you watch out for stalemate.' },
    explanation: [
      { title: { zh: '后负责缩小范围', en: 'The queen shrinks the box' }, body: { zh: '后可以横、竖、斜任意走，所以它能一次封住一整条线。把后放在离对方王一个“马步”的位置，王的活动范围会一步步变小，最后被压到边线上。', en: 'The queen moves any distance along ranks, files and diagonals, so it can close a whole line at once. Keeping it a knight\'s move away from the enemy king shrinks the king\'s area step by step until it is pressed to the edge.' } },
      { title: { zh: '王必须走上来', en: 'Your king has to come up' }, body: { zh: '后单独贴近对方的王会被吃掉，单独在远处又将不死。所以当对方的王到了边线，就把自己的王走过去，让它保护后要去的那一格。', en: 'Alone, a queen next to the king is simply captured, and from far away it cannot mate. Once the enemy king is on the edge, walk your king over so it guards the square where the queen will deliver mate.' } },
      { title: { zh: '每一步都检查逼和', en: 'Check for stalemate on every move' }, body: { zh: '如果对方没有被将军，却一步合法着也没有，就是逼和，比赛以和棋结束。王被压到角落时最容易出现逼和：走之前先数一数对方的王还剩几格。', en: 'If the opponent is not in check but has no legal move, it is stalemate and the game is drawn. It happens most often when the king is squeezed into a corner, so count the king\'s squares before you move.' } },
    ],
    pattern: [
      { zh: '对方只剩一个王，你有王和后', en: 'The opponent has a lone king; you have king and queen' },
      { zh: '后先封线，把王赶到边上', en: 'The queen cuts the king off and drives it to the edge' },
      { zh: '自己的王保护将死的那一格', en: 'Your king guards the mating square' },
    ],
    transferNote: { zh: '这里黑王在另一个角落。先用后封住第七横线，再在王的保护下将死；Qg6 和 Kf7 看起来很近，实际上都是逼和。', en: 'Here the king sits in the other corner. Close the seventh rank with the queen, then mate under your king\'s protection. Qg6 and Kf7 look close but both stalemate.' },
    defenseNote: { zh: '防守方应该尽量把王留在棋盘中央，并且朝角落走，寻找逼和的机会。', en: 'The defender keeps the king in the centre as long as possible and heads for a corner, hoping for stalemate.' },
  },
  {
    id: 'kr-box', patterns: ['kr-box'],
    title: { zh: '王车杀单王', en: 'King and rook against a lone king' },
    summary: { zh: '车负责封线，王负责“对王”，最后车沿边线将死。', en: 'The rook cuts the board, your king takes the opposition, and the rook mates along the edge.' },
    explanation: [
      { title: { zh: '车把王关进方框', en: 'The rook builds a box' }, body: { zh: '车控制一整条横线或竖线，对方的王不能越过。每当王退一步，就把车再往前移一条线，方框越来越小，王最终被逼到边上。', en: 'The rook controls a whole rank or file that the king cannot cross. Each time the king steps back, move the rook one line closer; the box shrinks until the king is on the edge.' } },
      { title: { zh: '对王', en: 'The opposition' }, body: { zh: '两个王在同一条线上，中间隔一格，叫“对王”。这时你的王控制了对方王前面的三格，车只要沿边线将军就是将死。', en: 'When the two kings face each other on the same line with one square between them, that is the opposition. Your king then covers the three squares in front of the enemy king, and a rook check along the edge is mate.' } },
      { title: { zh: '用车走一步“等着”', en: 'A waiting rook move' }, body: { zh: '如果对方的王躲开对王，你可以让车在同一条线上平移一步，不改变方框，只是把走棋权交给对方。对方的王只能回到对王的位置，或者让出更多空间。', en: 'If the king steps out of the opposition, slide the rook along its line without opening the box. That simply passes the move, and the king has to step back into the opposition or give up more room.' } },
    ],
    pattern: [
      { zh: '对方的王在边线上', en: 'The enemy king is on the edge' },
      { zh: '你的王和它对王', en: 'Your king stands in opposition to it' },
      { zh: '车沿边线将军，没有被王吃掉的危险', en: 'The rook checks along the edge and cannot be captured' },
    ],
    transferNote: { zh: '换成黑方再做一遍：方向反过来了，方法一样。先对王，再用车封住王逃跑的那条线。', en: 'The same technique as Black: the direction is reversed but the method is identical. Take the opposition first, then close the file the king wants to run to.' },
    defenseNote: { zh: '防守方要尽量避免和对方的王对王，并让王贴近车，逼对方浪费步数去保护车。', en: 'The defender avoids the opposition and moves toward the rook, forcing the attacker to spend moves protecting it.' },
  },
  {
    id: 'ladder', patterns: ['ladder', 'queen-ladder'],
    title: { zh: '双车杀（梯子杀）', en: 'The two-rook ladder' },
    summary: { zh: '两只车轮流将军，像下楼梯一样把王一格一格压到边线上，不需要王的帮助。', en: 'Two rooks take turns giving check and walk the king down to the edge like a ladder, with no help from your king.' },
    explanation: [
      { title: { zh: '一只将军，一只封线', en: 'One checks, one guards' }, body: { zh: '一只车封住一条线，另一只车在下一条线上将军，对方的王只能后退。接着两只车交换任务，再压一条线。', en: 'One rook holds a line while the other checks on the next line, so the king has to step back. Then the rooks swap jobs and push it back one more line.' } },
      { title: { zh: '车要离王远', en: 'Keep the rooks far away' }, body: { zh: '两只车互相并不保护。如果对方的王走近一只车，就把这只车平移到棋盘另一边，再继续将军。', en: 'The rooks do not protect each other. If the king comes close to one, move that rook to the far side of the board and carry on.' } },
      { title: { zh: '后加车也可以', en: 'A queen and rook work too' }, body: { zh: '同样的方法也适用于后加车，或者两个后。重子越多，梯子杀越快。', en: 'The same method works with a queen and a rook, or two queens. More heavy pieces make the ladder even faster.' } },
    ],
    pattern: [
      { zh: '两只重子在相邻的两条线上', en: 'Two heavy pieces on neighbouring lines' },
      { zh: '一只将军，另一只封住退路', en: 'One gives check, the other blocks the retreat' },
      { zh: '王被逼到边线', en: 'The king is pushed to the edge' },
    ],
    transferNote: { zh: '这次是黑方用双车把白王压向第一横线。先找出哪只车已经在封线，再用另一只车将军。', en: 'This time Black drives the white king down to the first rank. Find the rook that already holds a line, then check with the other.' },
    defenseNote: { zh: '防守方的机会是让王靠近某只车，逼进攻方浪费一步去挪车。', en: 'The defender\'s only hope is to approach a rook and make the attacker spend a move relocating it.' },
  },
  {
    id: 'back-rank', patterns: ['back-rank', 'corridor'],
    title: { zh: '底线杀', en: 'Back-rank mate' },
    summary: { zh: '王被自己的兵挡在底线上，车或后沿底线将死。', en: 'The king is shut in on its back rank by its own pawns, and a rook or queen mates along that rank.' },
    explanation: [
      { title: { zh: '自己的兵成了墙', en: 'Your own pawns become a wall' }, body: { zh: '易位之后，王前通常有三个兵保护。这三个兵挡住了对方的子，也挡住了王自己的退路。只要对方的车或后到达底线，王就无处可逃。', en: 'After castling, three pawns usually shield the king. They keep enemy pieces out, but they also block the king\'s own exit. Once an enemy rook or queen reaches the back rank, the king has nowhere to go.' } },
      { title: { zh: '数进攻子和防守子', en: 'Count attackers and defenders' }, body: { zh: '底线上的争夺就是数数：底线上有几个进攻子能到达，有几个防守子在守。进攻子多一个，就可以连续兑换，最后一个进攻子将死。', en: 'A back-rank fight is a count: how many attackers can reach the rank, and how many defenders guard it. With one more attacker you can trade down and the last attacker mates.' } },
      { title: { zh: '透气孔', en: 'Escape squares' }, body: { zh: '预防的方法很简单：在合适的时候把王前的一个兵走一步，例如 h3 或 h6，给王留一个“透气孔”。', en: 'The cure is simple: at a quiet moment, push one pawn in front of the king, such as h3 or h6, to give the king an escape square.' } },
    ],
    pattern: [
      { zh: '王在底线，前面的兵都没动', en: 'The king is on its back rank with the pawns in front unmoved' },
      { zh: '底线上的防守子比进攻子少', en: 'Fewer defenders than attackers on the back rank' },
      { zh: '车或后能沿底线将军', en: 'A rook or queen can check along the back rank' },
    ],
    transferNote: { zh: '这次进攻子是后和车。弃后把 c8 车引开，底线就失去了防守。', en: 'Here the attackers are a queen and a rook. The queen sacrifice drags the c8 rook away, and the back rank is left unguarded.' },
    defenseNote: { zh: '防守方应当早一点给王留透气孔，或者让一只车一直守在底线上。', en: 'The defender should make luft early, or keep a rook on the back rank at all times.' },
  },
  {
    id: 'scholars', patterns: ['scholars', 'fools'],
    title: { zh: '四步杀与二步杀', en: 'Scholar\'s Mate and Fool\'s Mate' },
    summary: { zh: '开局最常见的两个将死：后和象攻击 f7，或者自己打开了王前的斜线。学会怎么用，也学会怎么防。', en: 'The two most common opening mates: queen and bishop against f7, or a diagonal opened in front of your own king. Learn to play them and to stop them.' },
    explanation: [
      { title: { zh: 'f7 和 f2 最弱', en: 'f7 and f2 are the weak points' }, body: { zh: '开局时 f7（白方是 f2）只有王保护。如果后和象同时瞄准这一格，攻击两次、防守一次，就可能直接将死。', en: 'At the start, f7 (f2 for White) is defended only by the king. When queen and bishop both aim at it, two attackers beat one defender and it can be mate on the spot.' } },
      { title: { zh: '二步杀：不要乱推王前的兵', en: 'Fool\'s Mate: do not loosen the king\'s pawns' }, body: { zh: '1.f3 e5 2.g4 Qh4# 是最短的将死。f 兵和 g 兵一走，e1–h4 斜线就打开了，后一步就能将死。', en: '1.f3 e5 2.g4 Qh4# is the shortest possible mate. Moving the f- and g-pawns opens the e1–h4 diagonal, and the queen mates in one move.' } },
      { title: { zh: '怎样防守', en: 'How to defend' }, body: { zh: '对付四步杀，用 g6 挡住斜线，或者用 Qe7 保护 f7。之后一边出子一边赶走过早出来的后，你反而会领先发展。', en: 'Against Scholar\'s Mate, block with g6 or guard f7 with Qe7. Then develop while chasing the early queen, and you end up ahead in development.' } },
    ],
    pattern: [
      { zh: '王还在原位，没有易位', en: 'The king is still on its starting square' },
      { zh: 'f7 或 f2 被攻击的次数多于防守次数', en: 'f7 or f2 is attacked more often than it is defended' },
      { zh: '对王的斜线已经打开', en: 'A diagonal to the king has been opened' },
    ],
    transferNote: { zh: '这次轮到黑方：白方乱推了 f 兵和 g 兵。找出一步杀。', en: 'Now it is Black\'s turn: White has pushed the f- and g-pawns. Find the mate in one.' },
    defenseNote: { zh: '防守方开局时先出马和象、尽早易位，不要随意推动王前的 f 兵和 g 兵。', en: 'The defender develops knights and bishops, castles early, and leaves the f- and g-pawns in front of the king alone.' },
  },
  {
    id: 'smothered', patterns: ['smothered'],
    title: { zh: '闷杀', en: 'Smothered mate' },
    summary: { zh: '王被自己的子团团围住，马一将军就是将死。', en: 'The king is surrounded by its own pieces, and a single knight check is mate.' },
    explanation: [
      { title: { zh: '马的将军挡不住', en: 'A knight check cannot be blocked' }, body: { zh: '马是跳着走的，它的将军不能用别的子挡住。被马将军时，只能吃掉马或者走王。如果两样都做不到，就是将死。', en: 'A knight jumps, so its check cannot be blocked. The only answers are to capture the knight or move the king; if neither is possible, it is mate.' } },
      { title: { zh: '双将和弃后', en: 'Double check and a queen sacrifice' }, body: { zh: '经典的闷杀（菲利多尔的遗产）先用双将把王赶进角落，然后弃后，让对方的车自己堵住王的最后一格。', en: 'The classic version, Philidor\'s Legacy, uses a double check to drive the king into the corner, then sacrifices the queen so the defender\'s own rook fills the last free square.' } },
      { title: { zh: '角落里的王最危险', en: 'A cornered king is most at risk' }, body: { zh: '王在 h8（或 a8）时，四周只有三格。只要这三格都被自己的子占住，一匹马就够了。', en: 'A king on h8 (or a8) has only three neighbouring squares. If its own pieces fill all three, one knight is enough.' } },
    ],
    pattern: [
      { zh: '王在角落或边上', en: 'The king is in a corner or on the edge' },
      { zh: '王四周都是自己的子', en: 'Its own pieces fill the squares around it' },
      { zh: '马能将军且不会被吃', en: 'A knight can give check and cannot be taken' },
    ],
    transferNote: { zh: '同样的结构换到了 a8 角落。马已经在 a6 保护 b8，只差弃后这一步。', en: 'The same structure in the a8 corner. The knight already guards b8 from a6; only the queen sacrifice is missing.' },
    defenseNote: { zh: '防守方要注意角落里王的退路，必要时走一步兵（例如 h6 或 g6）给王留出空间。', en: 'The defender watches the cornered king\'s exits and makes room with a pawn move such as h6 or g6 when needed.' },
  },
  {
    id: 'arabian', patterns: ['arabian'],
    title: { zh: '阿拉伯杀', en: 'Arabian mate' },
    summary: { zh: '车在角落里贴身将军，马保护车并封住最后一格。', en: 'The rook checks right next to the cornered king, and the knight protects it and covers the last square.' },
    explanation: [
      { title: { zh: '最古老的杀法之一', en: 'One of the oldest mates' }, body: { zh: '这个杀法在一千多年前的古代阿拉伯象棋棋局里就已经出现，那时车和马的走法和今天一样。', en: 'This mate already appears in Arabic chess problems more than a thousand years old, from a time when the rook and knight moved just as they do today.' } },
      { title: { zh: '马一身两用', en: 'The knight does two jobs' }, body: { zh: '车贴着王将军时，王本来可以吃车。马保护车，让王不能吃；同时马还控制角落旁边车管不到的那一格。', en: 'When the rook checks next to the king, the king would normally take it. The knight protects the rook and also covers the one square beside the corner that the rook cannot reach.' } },
      { title: { zh: '先认出位置关系', en: 'Recognise the geometry' }, body: { zh: '王在角落，马在离角落两格斜对的位置（例如王 h8、马 f6），车能走到角落旁边的格子：这三点同时成立就要想到阿拉伯杀。', en: 'King in the corner, knight two squares diagonally away from it (king h8, knight f6), and a rook that can reach the square next to the king: when all three hold, think of the Arabian mate.' } },
    ],
    pattern: [
      { zh: '王在角落', en: 'The king is in a corner' },
      { zh: '马在离角落两格的斜对角', en: 'A knight sits two squares diagonally from the corner' },
      { zh: '车能贴着王将军', en: 'A rook can check right next to the king' },
    ],
    transferNote: { zh: '这次由黑方用车和马对付 h1 的白王，几何关系完全相同。', en: 'This time Black uses rook and knight against the king on h1; the geometry is exactly the same.' },
    defenseNote: { zh: '防守方应尽早赶走或换掉那匹控制角落的马。', en: 'The defender should chase away or trade off the knight that controls the corner.' },
  },
  {
    id: 'anastasia', patterns: ['anastasia'],
    title: { zh: '安娜斯塔西娅杀', en: 'Anastasia\'s mate' },
    summary: { zh: '马封住王旁边的两格，车或后沿边线将死。', en: 'A knight takes the two squares beside the king, and a rook or queen mates along the edge file.' },
    explanation: [
      { title: { zh: '名字的来历', en: 'Where the name comes from' }, body: { zh: '这个杀法得名于 1803 年的一部德国小说《安娜斯塔西娅与国际象棋》，书里描写了这个结构。', en: 'The mate takes its name from an 1803 German novel, Anastasia und das Schachspiel, in which the pattern appears.' } },
      { title: { zh: '马和兵关住王', en: 'Knight and pawn shut the king in' }, body: { zh: '王在 h7 时，e7 的马控制 g8 和 g6，王自己的 g7 兵挡住第三格。这时只要车或后沿 h 线将军，就是将死。', en: 'With the king on h7, a knight on e7 covers g8 and g6, and the king\'s own g7 pawn blocks the third square. A rook or queen check down the h-file is then mate.' } },
      { title: { zh: '弃后打开 h 线', en: 'Sacrifice to open the h-file' }, body: { zh: '如果 h 线上还有兵，可以先用后吃掉它，把王引到 h7，再用车沿 h 线将死。', en: 'If a pawn still blocks the h-file, the queen can take it as a sacrifice to pull the king to h7, and then the rook mates down the file.' } },
    ],
    pattern: [
      { zh: '王在边线上，旁边有自己的兵', en: 'The king is on the edge file with its own pawn beside it' },
      { zh: '马控制王旁边线上的两格', en: 'A knight covers two squares on the neighbouring file' },
      { zh: '车或后能沿边线将军', en: 'A rook or queen can check along the edge file' },
    ],
    transferNote: { zh: '马已经在 e7，h 线也是空的。找出车怎样一步将死。', en: 'The knight is already on e7 and the h-file is open. Find the rook\'s mate in one.' },
    defenseNote: { zh: '防守方要注意对方马跳到 e7（或 e2）这类格子，及时把它换掉，或者让王离开边线。', en: 'The defender watches for a knight landing on e7 (or e2) and trades it off, or brings the king away from the edge.' },
  },
  {
    id: 'boden', patterns: ['boden', 'double-bishop'],
    title: { zh: '博登杀与双象杀', en: 'Boden\'s mate and the double-bishop mate' },
    summary: { zh: '两只象从两条斜线一起控制王的格子，常常先弃后打开斜线。', en: 'Two bishops cover the king\'s squares from two diagonals, often after a queen sacrifice opens a line.' },
    explanation: [
      { title: { zh: '交叉的斜线', en: 'Crossing diagonals' }, body: { zh: '博登杀里两只象的斜线交叉成“X”，一只将军，另一只封住王的退路。名字来自 1853 年英国棋手塞缪尔·博登下出的一盘棋。', en: 'In Boden\'s mate the bishops\' diagonals cross like an X: one bishop gives check, the other cuts off the escape. It is named after the English player Samuel Boden, who played it in 1853.' } },
      { title: { zh: '长易位后的王最危险', en: 'A king castled queenside is most at risk' }, body: { zh: '长易位后王在 c8，b7、c7、d7 附近的斜线一旦打开，对方的两只象就能同时瞄准。弃后吃掉 c6 的子、迫使 b 兵吃回，是打开斜线的典型手段。', en: 'With the king on c8 after queenside castling, any opening of the diagonals near b7, c7 and d7 lets two enemy bishops aim at once. Sacrificing on c6 so the b-pawn has to recapture is the typical way to open them.' } },
      { title: { zh: '双象杀', en: 'The double-bishop mate' }, body: { zh: '两只象也可以站在相邻的两条平行斜线上：一只沿长斜线将军，另一只控制旁边那条斜线。', en: 'The bishops can also stand on two neighbouring parallel diagonals: one checks along the long diagonal and the other covers the diagonal next to it.' } },
    ],
    pattern: [
      { zh: '两只象都能到达王附近的斜线', en: 'Both bishops can reach diagonals near the king' },
      { zh: '王旁边的格子被自己的子堵住', en: 'The king\'s neighbouring squares are blocked by its own pieces' },
      { zh: '一只象将军，另一只封住退路', en: 'One bishop checks, the other closes the escape' },
    ],
    transferNote: { zh: '这是双象杀：两只象在相邻的平行斜线上。找出哪只象将军、哪只封线。', en: 'This is the double-bishop mate: two bishops on neighbouring parallel diagonals. Work out which one checks and which one guards.' },
    defenseNote: { zh: '防守方长易位后要小心对方的象，必要时用自己的象或马把关键斜线挡住或换掉。', en: 'After castling queenside the defender should watch the enemy bishops and block or trade them on the key diagonals.' },
  },
  {
    id: 'legal', patterns: ['legal'],
    title: { zh: '莱加尔杀', en: 'Légal\'s mate' },
    summary: { zh: '白方看似丢后，其实是陷阱：贪吃后的一方会被两匹马和一只象将死。', en: 'White seems to blunder the queen, but it is a trap: whoever grabs it is mated by two knights and a bishop.' },
    explanation: [
      { title: { zh: '牵制不是绝对的', en: 'The pin is not absolute' }, body: { zh: 'Bg4 牵制了 f3 的马：马一走，后就会被吃。但这只是“相对牵制”，马仍然可以合法地走。如果走马能带来更大的收获，丢后也可以接受。', en: 'Bg4 pins the f3 knight: if it moves, the queen hangs. But it is only a relative pin, so the knight may still move legally. If moving it wins more than the queen, losing the queen is fine.' } },
      { title: { zh: '将死比后更重要', en: 'Mate is worth more than a queen' }, body: { zh: 'Nxe5 之后，如果黑方吃后，Bxf7+ Ke7 Nd5# 就是将死。这个陷阱以 18 世纪法国棋手莱加尔的名字命名。', en: 'After Nxe5, if Black takes the queen, Bxf7+ Ke7 Nd5# is mate. The trap is named after the 18th-century French player Légal.' } },
      { title: { zh: '面对白送的子要先问为什么', en: 'Ask why before taking a gift' }, body: { zh: '对手送出大子时，先看看吃子之后对方有没有连续将军。在这个陷阱里，黑方正确的应着是 dxe5，只少一个兵。', en: 'When your opponent offers a big piece, check whether taking it allows a series of checks. Here Black\'s correct reply is dxe5, losing only a pawn.' } },
    ],
    pattern: [
      { zh: '对方的象牵制了你的马', en: 'An enemy bishop pins your knight' },
      { zh: '你的象瞄准 f7，另一匹马能跳到 d5', en: 'Your bishop aims at f7 and your other knight can reach d5' },
      { zh: '对方的王还在原位', en: 'The enemy king has not castled' },
    ],
    transferNote: { zh: '同样的陷阱出现在另一种开局里，黑方已经吃了后。按同样的方法将死。', en: 'The same trap in a different opening, and Black has already taken the queen. Mate the same way.' },
    defenseNote: { zh: '防守方面对 Nxe5 时应该吃马（dxe5），不要贪吃后。', en: 'Against Nxe5 the defender should take the knight (dxe5) instead of the queen.' },
  },
  {
    id: 'opera', patterns: ['opera'],
    title: { zh: '歌剧院杀', en: 'The Opera mate' },
    summary: { zh: '王还没有易位，车在底线贴着王将军，远处的象保护车。最有名的例子是莫菲 1858 年在巴黎歌剧院下的一盘棋。', en: 'The king has not castled, a rook checks next to it on the back rank, and a bishop protects the rook from afar. The famous example is Morphy\'s game at the Paris Opera in 1858.' },
    explanation: [
      { title: { zh: '不易位的王最危险', en: 'An uncastled king is a target' }, body: { zh: '王留在 e8，中间的线一旦打开，对方的车就能直接冲到底线。歌剧院对局里黑方一直没有易位，莫菲十七步就将死了对手。', en: 'A king left on e8 is exposed as soon as the centre opens, because enemy rooks can run straight to the back rank. In the Opera Game Black never castled, and Morphy mated in seventeen moves.' } },
      { title: { zh: '牵制和出子速度', en: 'Pins and development' }, body: { zh: '莫菲先出子，再用象牵制黑方的马，让它们动弹不得。被牵制的子保护不了别的格子，后面的连续弃子正是建立在这一点上。', en: 'Morphy developed first, then pinned Black\'s knights with his bishops so they could not move. A pinned piece cannot defend anything else, and that is what made his later sacrifices work.' } },
      { title: { zh: '弃后引开最后一个防守子', en: 'A queen sacrifice removes the last defender' }, body: { zh: 'Qb8+ 弃后，逼挡在 d 线上的 d7 马离开去吃后，d 线就通了。这时 Rd8# 由 g5 象从斜线保护，黑王无路可走。', en: 'Qb8+ sacrifices the queen so the d7 knight, which blocks the d-file, has to leave to take it, and the file is open. Rd8# is then protected by the g5 bishop along the diagonal, and the king has nowhere to go.' } },
    ],
    pattern: [
      { zh: '王还在 e8（或 e1），没有易位', en: 'The king is still on e8 (or e1) and has not castled' },
      { zh: '车能走到王旁边的底线格将军', en: 'A rook can check from the back-rank square next to the king' },
      { zh: '远处的象保护这只车', en: 'A bishop protects that rook from a distance' },
    ],
    transferNote: { zh: '这次是黑方进攻 e1 的白王。车沿 d 线冲到底线，b3 象从远处保护它。', en: 'Now Black attacks the king on e1. The rook runs down the d-file to the back rank, and the b3 bishop protects it from afar.' },
    defenseNote: { zh: '防守方要尽早易位；王还在中间时，不要让对方的车占住打开的线。', en: 'The defender should castle early, and while the king is still in the centre, keep enemy rooks off the open files.' },
  },
  {
    id: 'morphy', patterns: ['morphy', 'pillsbury'],
    title: { zh: '莫菲杀与皮尔斯伯里杀', en: 'Morphy\'s mate and Pillsbury\'s mate' },
    summary: { zh: '车和象配合对付角落里的王：一个将军，一个控制旁边的格子。', en: 'Rook and bishop team up against a king in the corner: one gives check, the other takes the square next to it.' },
    explanation: [
      { title: { zh: '莫菲杀：象将军，车封线', en: 'Morphy\'s mate: the bishop checks, the rook seals' }, body: { zh: '王在 h8，h7 是自己的兵。象沿长斜线将军，车占住 g 线控制 g8，王就无处可逃。这个杀法以美国棋手保罗·莫菲命名。', en: 'With the king on h8 and its own pawn on h7, a bishop checks along the long diagonal and a rook on the g-file covers g8, so the king has no square. It is named after the American player Paul Morphy.' } },
      { title: { zh: '皮尔斯伯里杀：车将军，象管角格', en: 'Pillsbury\'s mate: the rook checks, the bishop holds the corner' }, body: { zh: '王在 g8（白王在 g1），f8 是自己的车。车沿 g 线将军，象从长斜线控制角落，王同样被关死。用的还是车和象，只是分工换了过来。它以美国棋手哈里·皮尔斯伯里命名。', en: 'With the king on g8 (g1 for White) and its own rook on f8, a rook checks down the g-file and a bishop on the long diagonal holds the corner. The same two pieces mate, with their jobs swapped. It is named after the American player Harry Pillsbury.' } },
      { title: { zh: '先打开 g 线和长斜线', en: 'Open the g-file and the long diagonal first' }, body: { zh: '这类杀法通常要先清除挡路的子。课上用后吃掉 f6 马：黑方吃后，g 线和长斜线一起打开；不吃，Qxg7# 同样是将死。', en: 'These mates usually need a blocker removed first. In the lesson the queen takes the f6 knight: if Black takes back, the g-file and the long diagonal open together; if not, Qxg7# is mate anyway.' } },
    ],
    pattern: [
      { zh: '王在角落或角落旁边', en: 'The king is in the corner or next to it' },
      { zh: '象占住通向角落的长斜线', en: 'A bishop holds the long diagonal to the corner' },
      { zh: '车占住王旁边或王所在的直线', en: 'A rook holds the file next to or through the king' },
    ],
    transferNote: { zh: '这次是皮尔斯伯里杀：黑方的 b7 象已经控制 h1，找出车怎样将死。', en: 'This is Pillsbury\'s mate: Black\'s b7 bishop already holds h1. Find how the rook mates.' },
    defenseNote: { zh: '防守方要盯住对方长斜线上的象，不要轻易让王前的 g 兵被换掉或吃掉。', en: 'The defender watches the enemy bishop on the long diagonal and avoids losing or trading the g-pawn in front of the king.' },
  },
  {
    id: 'hook', patterns: ['hook'],
    title: { zh: '钩形杀', en: 'Hook mate' },
    summary: { zh: '车贴身将军，马保护车，兵又保护马：三枚子连成一个“钩”。', en: 'A rook checks next to the king, a knight protects the rook and a pawn protects the knight: three pieces linked like a hook.' },
    explanation: [
      { title: { zh: '三枚子一条链', en: 'A chain of three pieces' }, body: { zh: '车贴着王将军，王本来可以吃车，但马保护着车；马也在王旁边，王本来可以吃马，但兵又保护着马。每一环都有保护，链条才不会断。', en: 'The rook checks right next to the king, which would normally take it, but the knight protects the rook. The knight also stands next to the king, but a pawn protects the knight. Every link is protected, so the chain holds.' } },
      { title: { zh: '王自己的兵堵住退路', en: 'The king\'s own pawn blocks the exit' }, body: { zh: '课上的黑王在 e7，f7 是它自己的兵。车、马、兵控制其余的格子，这个兵则把最后一格堵死。这也是钩形杀和阿拉伯杀的区别：王不在角落，需要多一个兵帮忙。', en: 'In the lesson the king is on e7 and f7 holds its own pawn. Rook, knight and pawn cover the other squares, and that pawn closes the last one. That is the difference from the Arabian mate: the king is not in a corner, so one more pawn is needed.' } },
      { title: { zh: '不将军的一步也可以致命', en: 'A quiet move can be decisive' }, body: { zh: '1.Nf6 并不将军，但它同时控制 e8 和 d7，下一步 Re8# 无法阻止。先找对方没法应付的威胁，比急着将军更重要。', en: '1.Nf6 is not a check, but it covers e8 and d7 at once, and Re8# next cannot be stopped. Finding a threat the opponent cannot meet matters more than rushing to give check.' } },
    ],
    pattern: [
      { zh: '车能走到王旁边将军', en: 'A rook can check from a square next to the king' },
      { zh: '马在王旁边保护车', en: 'A knight next to the king protects the rook' },
      { zh: '兵保护马，王旁边有它自己的兵', en: 'A pawn protects the knight, and the king has its own pawn beside it' },
    ],
    transferNote: { zh: '这次是黑方进攻 f2 的白王。车、马、兵的关系和课上一样，只是方向反了过来。', en: 'This time Black attacks the king on f2. Rook, knight and pawn work just as in the lesson, only the direction is reversed.' },
    defenseNote: { zh: '防守方要及时赶走或换掉站在王旁边的马，尤其是有兵保护的马。', en: 'The defender should chase away or trade a knight that settles next to the king, especially one protected by a pawn.' },
  },
  {
    id: 'damiano', patterns: ['damiano', 'lolli'],
    title: { zh: '达米亚诺杀与洛利杀', en: 'Damiano\'s mate and Lolli\'s mate' },
    summary: { zh: '兵冲到对方王前，后在兵的保护下贴身将死。', en: 'A pawn reaches the enemy king, and the queen mates right next to the king under the pawn\'s protection.' },
    explanation: [
      { title: { zh: '兵是后的靠山', en: 'The pawn backs up the queen' }, body: { zh: '后贴着王将军时，王本来可以吃后。只要有一个兵保护后，王就吃不了。所以进攻方常常先把兵推到 g6 或 f6，再让后冲上来。', en: 'When the queen checks right next to the king, the king would normally take it. A single pawn protecting the queen stops that, which is why attackers often push a pawn to g6 or f6 first and bring the queen in afterwards.' } },
      { title: { zh: '达米亚诺杀：后在 h7', en: 'Damiano\'s mate: the queen on h7' }, body: { zh: 'g6 兵保护 h7，后从 h 线冲到 h7 将军。名字来自葡萄牙棋手达米亚诺，他在 1512 年出版的书里记下了这个杀法。课上先弃车把王引到 h8，后再沿 h 线追过去。', en: 'The g6 pawn protects h7, and the queen comes down the h-file to check there. It is named after the Portuguese player Pedro Damiano, who published it in 1512. In the lesson a rook sacrifice first draws the king to h8, then the queen follows down the h-file.' } },
      { title: { zh: '洛利杀：后在 g7', en: 'Lolli\'s mate: the queen on g7' }, body: { zh: 'f6 兵保护 g7，后冲到王的正前方将军。名字来自 18 世纪意大利棋手洛利。两个杀法道理相同：兵在前面开路，后在兵的保护下贴身将军。', en: 'The f6 pawn protects g7, and the queen checks from the square right in front of the king. It is named after the 18th-century Italian player Giambattista Lolli. The idea is the same in both: the pawn leads, and the queen checks under its protection.' } },
    ],
    pattern: [
      { zh: '王在底线，王前有对方的兵', en: 'The king is on its back rank with an enemy pawn close in front' },
      { zh: '这个兵保护王旁边的一格', en: 'That pawn protects a square next to the king' },
      { zh: '后能走到这一格将军', en: 'The queen can reach that square with check' },
    ],
    transferNote: { zh: '这次是洛利杀：黑方的 f3 兵已经站好，找出后的一步杀。', en: 'This is Lolli\'s mate: Black\'s f3 pawn is already in place. Find the queen\'s mate in one.' },
    defenseNote: { zh: '防守方要尽早吃掉或挡住冲到王前的兵，例如用 fxg6 吃掉 g6 兵。', en: 'The defender should take or block a pawn that reaches the king, for example by capturing it with fxg6.' },
  },
  {
    id: 'epaulette', patterns: ['epaulette'],
    title: { zh: '肩章杀', en: 'Epaulette mate' },
    summary: { zh: '王两侧被自己的子堵住，像军服上的两个肩章，后从正前方隔一格将死。', en: 'The king\'s own pieces stand on both sides of it like epaulettes on a uniform, and the queen mates from two squares in front.' },
    explanation: [
      { title: { zh: '自己的子成了墙', en: 'Its own pieces become walls' }, body: { zh: '王在 e8，两只车在 d8 和 f8。平时车在王旁边看起来很安全，可一旦对方的后到了 e6，d8 和 f8 就成了王出不去的两堵墙。', en: 'The king is on e8 with its rooks on d8 and f8. Normally rooks next to the king look safe, but once an enemy queen reaches e6, d8 and f8 are two walls the king cannot get through.' } },
      { title: { zh: '后隔一格将军', en: 'The queen checks from two squares away' }, body: { zh: '后在 e6 将军时，同时控制 d7、e7 和 f7 三格。后离王隔着一格，王吃不到它，所以后不需要保护。', en: 'From e6 the queen checks and covers d7, e7 and f7 at once. It stands two squares from the king, out of reach, so it needs no protection.' } },
      { title: { zh: '先把王赶到两肩中间', en: 'Drive the king between its shoulders first' }, body: { zh: '课上的黑王原来在 e7。马的将军挡不住，黑王只能退回 e8，正好走进两只车中间。用将军把王赶到想要的格子，是很多杀法都会用到的手法。', en: 'In the lesson the king starts on e7. A knight check cannot be blocked, so the king has to step back to e8, right between its rooks. Checking to drive the king onto the square you want is a technique many mates use.' } },
    ],
    pattern: [
      { zh: '王在边线上', en: 'The king is on an edge' },
      { zh: '王沿边线的两侧都是自己的子', en: 'Its own pieces stand on both sides of it along that edge' },
      { zh: '后能走到王正前方隔一格的地方', en: 'The queen can reach the square two in front of the king' },
    ],
    transferNote: { zh: '肩章杀也能发生在棋盘侧边：白王在 h4，h3 和 h5 是它自己的兵。', en: 'The epaulette mate also happens on the side edge: the white king is on h4 with its own pawns on h3 and h5.' },
    defenseNote: { zh: '防守方不要让自己的子同时堵在王的两边；需要时让王离开边线，或者控制王前隔一格的那一格。', en: 'The defender should avoid parking pieces on both sides of the king; when needed, move the king off the edge or control the square two in front of it.' },
  },
  {
    id: 'dovetail', patterns: ['dovetail', 'swallows-tail'],
    title: { zh: '鸽尾杀与燕尾杀', en: 'Dovetail mate and swallow\'s tail mate' },
    summary: { zh: '后在保护下贴身将军，后够不到的两格正好被王自己的子堵住。', en: 'A protected queen checks right next to the king, and the two squares the queen cannot reach hold the king\'s own pieces.' },
    explanation: [
      { title: { zh: '后贴身将军能管几格', en: 'What a queen covers from next to the king' }, body: { zh: '后贴着王将军时，能控制王周围的大部分格子，只有两格够不着。如果这两格正好被王自己的子占着，又没有子能吃后，就是将死。', en: 'A queen checking from next to the king covers most of the squares around it; only two are out of its reach. If the king\'s own pieces sit on exactly those squares and nothing can take the queen, it is mate.' } },
      { title: { zh: '鸽尾杀：后从斜线来', en: 'Dovetail: the queen comes from the diagonal' }, body: { zh: '后在王的斜对角将军（课上是 d6 对 e7），够不到的是王另一侧的两格 e8 和 f7。这两格被黑车和黑兵堵住，形状像木工的燕尾榫（英文叫 dovetail），所以叫鸽尾杀。', en: 'With the queen checking from a diagonal (d6 against e7), the two squares it cannot reach are on the far side of the king, e8 and f7. Black\'s rook and pawn fill them, in a shape like a carpenter\'s dovetail joint.' } },
      { title: { zh: '燕尾杀：后从正面来', en: 'Swallow\'s tail: the queen comes face to face' }, body: { zh: '后在王的正前方贴身将军，够不到的是王斜后方的两格。这两格被自己的子占住，就像燕子分叉的尾巴。课后的新局面里，白王在 e2，d1 和 f1 的两只车就是燕尾。', en: 'With the queen checking face to face, the squares it cannot reach are the two diagonally behind the king. Filled with the king\'s own pieces, they look like a swallow\'s forked tail. In the transfer position the king is on e2, and the rooks on d1 and f1 are the tail.' } },
    ],
    pattern: [
      { zh: '后在保护下贴着王将军', en: 'A protected queen checks next to the king' },
      { zh: '后够不到的两格被王自己的子占住', en: 'The two squares the queen cannot reach hold the king\'s own pieces' },
      { zh: '没有子能吃掉后', en: 'Nothing can capture the queen' },
    ],
    transferNote: { zh: '这次是燕尾杀：后要从正面贴上去，先看清是谁保护它。', en: 'This is the swallow\'s tail: the queen has to check face to face. First see what protects it.' },
    defenseNote: { zh: '王离开原位以后，防守方要注意别让自己的子堵在王身后，同时盯住对方能保护后的兵和马。', en: 'Once the king has left its home square, the defender should avoid hemming it in from behind with its own pieces, and watch the pawns and knights that could support an enemy queen.' },
  },
]

export const mateLessons: MateLesson[] = prose.map((lesson) => ({
  ...lesson,
  quiz: mateExercises[lesson.id],
  reviewPrompts: mateReviewExercises[lesson.id],
}))

/** Named mate pattern → the lesson that teaches it. MATE_PATTERNS.lessonId mirrors this (tested). */
export const mateLessonForPattern: Partial<Record<MatePatternId, MateLessonId>> = Object.fromEntries(
  prose.flatMap((lesson) => lesson.patterns.map((pattern) => [pattern, lesson.id])),
)

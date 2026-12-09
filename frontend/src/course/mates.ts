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

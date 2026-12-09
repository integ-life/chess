import { foundationExercises, type FoundationExercise } from './exercises/foundation'
import type { Bilingual } from './pattern'

export type FoundationLessonId = keyof typeof foundationExercises

export interface FoundationLesson extends FoundationExercise {
  id: FoundationLessonId
  title: Bilingual
  summary: Bilingual
  sections: { title: Bilingual; body: Bilingual }[]
  keyPoints: Bilingual[]
}

export const foundationLessons: FoundationLesson[] = [
  {
    id: 'board',
    title: { zh: '棋盘与坐标', en: 'The board and coordinates' },
    summary: { zh: '64 个格子、8 条竖线和 8 条横线，以及每个格子的名字。', en: 'Sixty-four squares, eight files and eight ranks, and the name of every square.' },
    sections: [
      { title: { zh: '竖线和横线', en: 'Files and ranks' }, body: { zh: '棋盘有 8×8 共 64 个深浅相间的格子。竖着的 8 条线叫“直线”，从白方左手边起依次是 a 到 h；横着的 8 条线叫“横线”，从白方这边起依次是 1 到 8。', en: 'The board has 64 light and dark squares in an 8×8 grid. The eight columns are files, lettered a to h from White\'s left; the eight rows are ranks, numbered 1 to 8 from White\'s side.' } },
      { title: { zh: '每个格子都有名字', en: 'Every square has a name' }, body: { zh: '格子的名字是“竖线字母 + 横线数字”，例如 e4、d5、h8。白方的棋子从第 1、2 横线开始，黑方的从第 7、8 横线开始，所以不管从哪一边看，同一个格子的名字都不变。', en: 'A square is named by its file letter and rank number, such as e4, d5 or h8. White starts on ranks 1 and 2, Black on ranks 7 and 8, and a square keeps its name whichever side you look from.' } },
      { title: { zh: '摆棋的两个口诀', en: 'Two rules for setting up' }, body: { zh: '“右手白”：每位棋手右手边的角格是浅色。“后站本色”：白后在浅色的 d1，黑后在深色的 d8，王在后的旁边。第二横线摆满兵，角上是车，接着是马和象。', en: '"Light on the right": the corner square at each player\'s right hand is light. "Queen on her colour": the white queen goes on the light d1, the black queen on the dark d8, with the king beside her. Pawns fill the second rank; rooks go in the corners, then knights and bishops.' } },
    ],
    keyPoints: [
      { zh: '竖线 a–h，横线 1–8', en: 'Files a–h, ranks 1–8' },
      { zh: '右下角是浅色格', en: 'The bottom-right corner is light' },
      { zh: '后站在和自己同色的格子上', en: 'The queen starts on her own colour' },
    ],
    ...foundationExercises.board,
  },
  {
    id: 'pieces',
    title: { zh: '棋子怎样走', en: 'How the pieces move' },
    summary: { zh: '王、后、车、象、马各有自己的走法；只有马能跳过其他棋子。', en: 'King, queen, rook, bishop and knight each have their own move; only the knight can jump.' },
    sections: [
      { title: { zh: '直线和斜线', en: 'Straight lines and diagonals' }, body: { zh: '车沿横线或竖线走任意格；象沿斜线走任意格，所以一只象永远只走同一种颜色的格子；后既能像车也能像象，是最强的棋子。这三种棋子都不能越过路线上的任何棋子。', en: 'The rook moves any distance along a rank or file. The bishop moves any distance diagonally, so it always stays on one colour. The queen moves like a rook or a bishop and is the strongest piece. None of these three can pass another piece in its path.' } },
      { title: { zh: '马走“日”字', en: 'The knight moves in an L' }, body: { zh: '马先直走两格再横走一格（或先横走两格再直走一格），落点总是和出发格颜色相反。马是唯一能跳过其他棋子的子。', en: 'The knight moves two squares in one direction and then one square sideways. It always lands on the opposite colour, and it is the only piece that can jump over others.' } },
      { title: { zh: '王和吃子', en: 'The king, and capturing' }, body: { zh: '王向任意方向走一格，但不能走到被对方控制的格子上。除了兵以外，每个棋子吃子的方式和走法相同：走到对方棋子所在的格子，把它拿掉。不能吃自己的子，也不能吃对方的王。', en: 'The king moves one square in any direction but may never step onto a square the opponent controls. Every piece except the pawn captures the way it moves: it lands on the enemy piece\'s square and removes it. You cannot capture your own pieces or the enemy king.' } },
    ],
    keyPoints: [
      { zh: '车走直线，象走斜线，后两者都行', en: 'Rooks go straight, bishops diagonally, the queen both ways' },
      { zh: '马走“日”字，可以跳过棋子', en: 'The knight moves in an L and can jump' },
      { zh: '王每次一格，不能走进被控制的格子', en: 'The king moves one square and never into an attacked square' },
    ],
    ...foundationExercises.pieces,
  },
  {
    id: 'pawns',
    title: { zh: '兵：前进、吃子、吃过路兵和升变', en: 'Pawns: moving, capturing, en passant and promotion' },
    summary: { zh: '兵是唯一不能后退、走法和吃法不同的棋子，还有两条特殊规则。', en: 'The pawn is the only piece that cannot go back and that captures differently from how it moves, and it has two special rules.' },
    sections: [
      { title: { zh: '直走斜吃', en: 'Straight ahead, capture diagonally' }, body: { zh: '兵每次向前走一格；还在初始位置时可以选择一次走两格。兵吃子是向前斜走一格。正前方有任何棋子，兵就被挡住了。', en: 'A pawn moves one square forward, or two squares on its very first move. It captures one square diagonally forward. Any piece directly in front of it blocks it.' } },
      { title: { zh: '吃过路兵', en: 'En passant' }, body: { zh: '对方的兵从初始位置一次走两格，停在你的兵旁边时，你可以在紧接着的下一步把它当作只走了一格来吃：你的兵斜走到它“路过”的那一格，它被拿掉。下一步不吃，这个机会就消失了。', en: 'When an enemy pawn moves two squares from its start and lands beside your pawn, on the very next move you may capture it as if it had moved one square: your pawn goes diagonally to the square it passed over, and it is removed. If you wait a move, the chance is gone.' } },
      { title: { zh: '升变', en: 'Promotion' }, body: { zh: '兵走到对方的底线时，必须立刻变成同色的后、车、象或马（不能变成王，也不能继续当兵）。所以场上可以有两个甚至更多的后。', en: 'A pawn that reaches the far rank must at once become a queen, rook, bishop or knight of its colour (never a king, and it cannot stay a pawn). That is how a side can have two or more queens.' } },
    ],
    keyPoints: [
      { zh: '兵直走斜吃，永远不后退', en: 'Pawns move straight, capture diagonally and never go back' },
      { zh: '吃过路兵只能在对方走完的下一步', en: 'En passant is only possible on the very next move' },
      { zh: '到达底线必须升变', en: 'A pawn on the last rank must promote' },
    ],
    ...foundationExercises.pawns,
  },
  {
    id: 'castling',
    title: { zh: '王车易位', en: 'Castling' },
    summary: { zh: '一步棋同时走王和车，把王藏到安全的角落，并让车出动。', en: 'One move that moves king and rook together, tucking the king away and bringing the rook into play.' },
    sections: [
      { title: { zh: '怎样易位', en: 'How to castle' }, body: { zh: '王向一只车的方向走两格，这只车跳到王的另一边，紧挨着王。向 h 车一侧叫短易位（O-O），王到 g1、车到 f1；向 a 车一侧叫长易位（O-O-O），王到 c1、车到 d1。在本站的棋盘上，点王再点它要去的格子即可。', en: 'The king moves two squares towards a rook, and that rook jumps over to stand right beside it. Towards the h-rook is kingside castling (O-O): king g1, rook f1. Towards the a-rook is queenside castling (O-O-O): king c1, rook d1. On this site, tap the king and then its destination square.' } },
      { title: { zh: '什么时候不能易位', en: 'When you may not castle' }, body: { zh: '王或这只车已经走过；王和车之间有棋子；王正在被将军；王要经过或到达的格子被对方控制。车被攻击、或者车要经过的格子（长易位时的 b1）被攻击，都不影响易位。', en: 'You may not castle if the king or that rook has already moved, if anything stands between them, if the king is in check, or if the king would cross or land on an attacked square. It does not matter if the rook is attacked or crosses an attacked square (b1 when castling queenside).' } },
      { title: { zh: '为什么要易位', en: 'Why castle' }, body: { zh: '开局后中心很快会被打开，留在中间的王容易遭到攻击。易位把王藏到兵的后面，同时让车走向中间的直线。大多数对局里，双方都会在前十步内易位。', en: 'The centre opens up quickly, and a king left there is easy to attack. Castling hides the king behind pawns and brings a rook towards the central files. In most games both sides castle within the first ten moves.' } },
    ],
    keyPoints: [
      { zh: 'O-O：王 g1 车 f1；O-O-O：王 c1 车 d1', en: 'O-O: king g1, rook f1; O-O-O: king c1, rook d1' },
      { zh: '被将军时不能易位', en: 'No castling out of check' },
      { zh: '王不能经过或到达被控制的格子', en: 'The king may not cross or land on an attacked square' },
    ],
    ...foundationExercises.castling,
  },
  {
    id: 'checkmate',
    title: { zh: '将军、将死与逼和', en: 'Check, checkmate and stalemate' },
    summary: { zh: '将死对方的王就赢了；如果对方没被将军却无棋可走，那是和棋。', en: 'Checkmate wins the game; if the opponent is not in check but cannot move, it is a draw.' },
    sections: [
      { title: { zh: '将军', en: 'Check' }, body: { zh: '王被对方的棋子攻击，叫被将军。被将军的一方必须马上解除：把王走开、吃掉将军的子，或者在中间垫一个子挡住。任何让自己的王仍被攻击的走法都是非法的。', en: 'A king attacked by an enemy piece is in check. The side in check must escape at once: move the king, capture the checking piece, or put a piece in between. Any move that leaves your own king attacked is illegal.' } },
      { title: { zh: '将死', en: 'Checkmate' }, body: { zh: '王被将军，而且三种方法都无法解除，就是将死，比赛立即结束，将死的一方获胜。王永远不会真的被吃掉。', en: 'When the king is in check and none of the three escapes works, it is checkmate: the game ends at once and the side giving mate wins. The king is never actually captured.' } },
      { title: { zh: '逼和是和棋', en: 'Stalemate is a draw' }, body: { zh: '轮到一方走棋，他没有被将军，但没有任何合法着，这叫逼和（也叫无子可动），比赛以和棋结束。优势很大的一方要特别小心，不要把对方逼到无棋可走。', en: 'If the side to move is not in check but has no legal move, it is stalemate and the game is drawn. The side that is far ahead must take care not to leave the opponent without a move.' } },
    ],
    keyPoints: [
      { zh: '应将三法：走王、吃子、垫子', en: 'Three ways out of check: move, capture, block' },
      { zh: '将死获胜', en: 'Checkmate wins' },
      { zh: '逼和是和棋', en: 'Stalemate is a draw' },
    ],
    ...foundationExercises.checkmate,
  },
  {
    id: 'draws',
    title: { zh: '和棋', en: 'Draws' },
    summary: { zh: '除了逼和，还有子力不足、三次重复、五十回合和双方同意。', en: 'Besides stalemate there are insufficient material, threefold repetition, the fifty-move rule and agreement.' },
    sections: [
      { title: { zh: '子力不足', en: 'Insufficient material' }, body: { zh: '如果双方剩下的子力不可能将死对方，例如王对王、王加一象对王、王加一马对王，比赛直接判和。', en: 'If neither side has enough material to give mate, for example king against king, king and bishop against king, or king and knight against king, the game is drawn.' } },
      { title: { zh: '重复和五十回合', en: 'Repetition and the fifty-move rule' }, body: { zh: '同一个局面（同一方走棋、易位和吃过路兵的权利也相同）出现三次，可以判和。连续五十个回合双方都没有吃子、也没有走兵，也可以判和。', en: 'If the same position occurs three times (same side to move, same castling and en passant rights), a draw can be claimed. The same goes for fifty moves by each side without a capture or a pawn move.' } },
      { title: { zh: '同意和棋', en: 'Agreement' }, body: { zh: '双方也可以商量和棋。落后的一方要记住这些规则：逼和、长将（不停地将军造成重复）都是挽救败局的办法。', en: 'The players may also agree to a draw. When you are losing, remember these rules: stalemate and perpetual check (endless checks that repeat the position) can save a lost game.' } },
    ],
    keyPoints: [
      { zh: '王对王、王加一象或一马对王都是和棋', en: 'K v K, K+B v K and K+N v K are draws' },
      { zh: '三次重复、五十回合可以判和', en: 'Threefold repetition and the fifty-move rule' },
      { zh: '落后时去找逼和或长将', en: 'When behind, look for stalemate or perpetual check' },
    ],
    ...foundationExercises.draws,
  },
  {
    id: 'notation',
    title: { zh: '记谱：标准代数记谱法', en: 'Algebraic notation' },
    summary: { zh: '用字母和格子名记录每一步，读懂书上和本站的棋谱。', en: 'Write every move with a letter and a square name, and read the games in books and on this site.' },
    sections: [
      { title: { zh: '棋子字母和格子', en: 'Piece letters and squares' }, body: { zh: '王 K，后 Q，车 R，象 B，马 N，兵不写字母。一步棋写成“棋子字母 + 到达的格子”，例如 Nf3 是马走到 f3，e4 是兵走到 e4。', en: 'King K, queen Q, rook R, bishop B, knight N; pawns have no letter. A move is the piece letter plus the destination square: Nf3 is a knight to f3, e4 is a pawn to e4.' } },
      { title: { zh: '吃子、将军和特殊着法', en: 'Captures, checks and special moves' }, body: { zh: '吃子加 x（Bxc6；兵吃子写出发的竖线，如 exd5），将军加 +，将死加 #。短易位 O-O，长易位 O-O-O，升变写成 e8=Q。', en: 'A capture adds x (Bxc6; a pawn capture names its starting file, as in exd5). Check adds +, mate adds #. Castling is O-O or O-O-O, and promotion is written like e8=Q.' } },
      { title: { zh: '区分两个同样的子', en: 'Telling two pieces apart' }, body: { zh: '如果两个同类棋子都能走到同一格，就在字母后面加上出发的竖线（Nbd2），竖线相同时加横线（R1e2）。整盘棋按回合编号：1.e4 e5 2.Nf3 Nc6。存成文件时用 PGN 格式。', en: 'If two pieces of the same kind can reach the same square, add the starting file after the letter (Nbd2), or the rank if the files match (R1e2). A game is numbered by move: 1.e4 e5 2.Nf3 Nc6. Saved games use the PGN file format.' } },
    ],
    keyPoints: [
      { zh: 'K Q R B N，兵不写字母', en: 'K Q R B N, no letter for pawns' },
      { zh: 'x 吃子，+ 将军，# 将死', en: 'x capture, + check, # mate' },
      { zh: '有歧义时加出发的竖线或横线', en: 'Add the starting file or rank when two pieces could go' },
    ],
    ...foundationExercises.notation,
  },
  {
    id: 'values',
    title: { zh: '子力价值与开局原则', en: 'Piece values and opening principles' },
    summary: { zh: '用简单的分值判断交换是否划算，再用三条原则走好开局。', en: 'Use simple point values to judge trades, and three principles to play the opening well.' },
    sections: [
      { title: { zh: '子力价值', en: 'Piece values' }, body: { zh: '常用的分值是：兵 1，马 3，象 3，车 5，后 9。王是无价的。吃子前先算一算：用 3 分的子换 5 分的子就赚了 2 分，反过来就亏了。', en: 'The usual values are pawn 1, knight 3, bishop 3, rook 5, queen 9; the king is priceless. Before capturing, add it up: giving a 3-point piece for a 5-point piece gains two points, the other way round loses two.' } },
      { title: { zh: '先看对方能不能吃回', en: 'Check whether it can be taken back' }, body: { zh: '吃一个有保护的子，对方会吃回来。只有当你吃掉的价值大于你可能失去的价值时，交换才划算。没有保护的子（“挂着的子”）是最容易赢的。', en: 'If the piece you take is protected, it will be taken back. A trade only pays when what you win is worth more than what you can lose. Unprotected pieces are the easiest to win.' } },
      { title: { zh: '开局三原则', en: 'Three opening principles' }, body: { zh: '用兵和子控制中心（e4、d4、e5、d5）；尽快出动马和象，不要同一个子走两次；早点易位，让王安全、车连起来。不要太早把后走出来。', en: 'Control the centre (e4, d4, e5, d5) with pawns and pieces; develop knights and bishops quickly without moving one piece twice; castle early so the king is safe and the rooks connect. Do not bring the queen out too soon.' } },
    ],
    keyPoints: [
      { zh: '兵 1、马 3、象 3、车 5、后 9', en: 'Pawn 1, knight 3, bishop 3, rook 5, queen 9' },
      { zh: '吃子前先看能不能被吃回', en: 'Before capturing, check whether it can be recaptured' },
      { zh: '控制中心、出子、易位', en: 'Centre, development, castling' },
    ],
    ...foundationExercises.values,
  },
]

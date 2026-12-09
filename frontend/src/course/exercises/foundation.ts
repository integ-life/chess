import type { Bilingual } from '../pattern'
import type { CourseQuiz } from './mates'

export interface FoundationPractice {
  fen: string
  prompt: Bilingual
  /** SAN of every move that solves the exercise. The tests check this list against the move generator. */
  accept: string[]
  success: Bilingual
  /** SAN that must be illegal in this position (the tests check it): the point of the exercise. */
  illegal?: string[]
}

export interface FoundationExercise {
  practice: FoundationPractice
  ruling: { prompt: Bilingual; answer: Bilingual }
  quiz: CourseQuiz
  reviewPrompts: Bilingual[]
}

export const foundationExercises = {
  board: {
    practice: {
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      prompt: { zh: '用坐标找格子：把 e2 的兵走到 e4。', en: 'Use the coordinates: move the pawn from e2 to e4.' },
      accept: ['e4'],
      success: { zh: '对。e 是第五条竖线，4 是从白方数起的第四条横线。这步棋记作 e4。', en: 'Right. e is the fifth file and 4 is the fourth rank counted from White\'s side. The move is written e4.' },
    },
    ruling: {
      prompt: { zh: '摆棋盘时，右下角的格子应该是什么颜色？', en: 'When you set up the board, what colour is the square in the bottom-right corner?' },
      answer: { zh: '浅色。口诀是“右手白”：每位棋手右手边最近的角格都是浅色。摆反了，王和后的位置也会跟着错。', en: 'Light. Remember "light on the right": the corner square nearest each player\'s right hand is light. If the board is turned the wrong way, the king and queen end up on the wrong squares too.' },
    },
    quiz: { prompt: { zh: '开局时白后站在哪一格？', en: 'Where does the white queen start?' }, choices: [
      { text: { zh: 'd1', en: 'd1' }, correct: true, feedback: { zh: '对。后站在和自己同色的格子上：白后在浅色的 d1，黑后在深色的 d8。', en: 'Right. The queen starts on her own colour: the white queen on the light d1, the black queen on the dark d8.' } },
      { text: { zh: 'e1', en: 'e1' }, feedback: { zh: 'e1 是白王的位置。记住“后站本色”：白后在浅色的 d1。', en: 'e1 is the white king\'s square. Remember "queen on her colour": the white queen starts on the light d1.' } },
      { text: { zh: 'd8', en: 'd8' }, feedback: { zh: 'd8 是黑后的位置。白方的棋子都从第一、二横线开始。', en: 'd8 is the black queen\'s square. White\'s pieces all start on ranks 1 and 2.' } },
    ] },
    reviewPrompts: [
      { zh: '不看棋盘，说出 a1、h1、a8、h8 四个角格的颜色。', en: 'Without looking, name the colour of the four corners a1, h1, a8 and h8.' },
      { zh: '在空棋盘上摆好开局局面，再用“右手白”和“后站本色”检查一遍。', en: 'Set up the starting position on an empty board and check it with "light on the right" and "queen on her colour".' },
      { zh: '从黑方的角度看棋盘，说出 e4 和 d5 在哪里。', en: 'Look at the board from Black\'s side and point to e4 and d5.' },
    ],
  },
  pieces: {
    practice: {
      fen: '4k3/8/8/1r6/8/2N5/8/4K3 w - - 0 1',
      prompt: { zh: '黑车没有保护。用马吃掉它。', en: 'The black rook is undefended. Capture it with the knight.' },
      accept: ['Nxb5'],
      success: { zh: '对。马走“日”字：先直走两格，再横走一格。从 c3 正好跳到 b5。', en: 'Right. The knight moves in an L: two squares one way, then one square to the side. From c3 it lands exactly on b5.' },
    },
    ruling: {
      prompt: { zh: '车和对方的王之间隔着一个棋子。车能不能越过它将军？', en: 'There is one piece between a rook and the enemy king. Can the rook check through it?' },
      answer: { zh: '不能。车、象、后都必须走在畅通的线上，不能越过任何棋子。只有马可以跳过其他棋子。', en: 'No. Rooks, bishops and queens need an open line and can never jump. Only the knight can jump over other pieces.' },
    },
    quiz: { prompt: { zh: '哪个棋子可以跳过其他棋子？', en: 'Which piece can jump over other pieces?' }, choices: [
      { text: { zh: '马', en: 'The knight' }, correct: true, feedback: { zh: '对。马走“日”字，中间的格子有没有棋子都不影响它。', en: 'Right. The knight moves in an L, and it does not matter what stands in between.' } },
      { text: { zh: '后', en: 'The queen' }, feedback: { zh: '后是最强的棋子，可以横、竖、斜走任意格，但路线上有子就会被挡住。', en: 'The queen is the strongest piece and moves any distance along ranks, files and diagonals, but it is blocked by anything in its way.' } },
      { text: { zh: '王', en: 'The king' }, feedback: { zh: '王每次只能向任意方向走一格，不能跳。', en: 'The king moves one square in any direction and never jumps.' } },
    ] },
    reviewPrompts: [
      { zh: '把马放在 d4，数出它能走到的八个格子。再把马放在 a1，数一数还剩几个。', en: 'Put a knight on d4 and list its eight squares. Then put it on a1 and count how many are left.' },
      { zh: '说出王、后、车、象、马各自怎样走，再说出哪些棋子会被挡住。', en: 'Describe how the king, queen, rook, bishop and knight move, and say which of them can be blocked.' },
      { zh: '为什么一只象一辈子只能走同一种颜色的格子？', en: 'Why does a bishop stay on squares of one colour for the whole game?' },
    ],
  },
  pawns: {
    practice: {
      fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
      prompt: { zh: '黑方刚刚把 d 兵从 d7 走到 d5，停在你的 e5 兵旁边。现在吃过路兵。', en: 'Black has just played the d-pawn from d7 to d5, right next to your e5 pawn. Capture it en passant.' },
      accept: ['exd6'],
      success: { zh: '对。吃过路兵时，你的兵斜走到黑兵刚刚“路过”的 d6，d5 的黑兵被拿掉。这个机会只在对方走完之后的下一步有效。', en: 'Right. Your pawn moves diagonally to d6, the square the black pawn passed over, and the pawn on d5 is removed. You may do this only on the very next move.' },
    },
    ruling: {
      prompt: { zh: '兵走到最后一横线时，可以选择不升变、继续当兵吗？', en: 'When a pawn reaches the last rank, may it stay a pawn?' },
      answer: { zh: '不可以。兵到达底线必须立刻升变为同色的后、车、象或马，由走棋的一方选择。绝大多数时候选后，但有时选马能将军或避免逼和。', en: 'No. A pawn reaching the last rank must at once become a queen, rook, bishop or knight of the same colour, chosen by the player. Usually that is a queen, but sometimes a knight gives check or avoids stalemate.' },
    },
    quiz: { prompt: { zh: '兵怎样吃子？', en: 'How does a pawn capture?' }, choices: [
      { text: { zh: '向前斜走一格', en: 'One square diagonally forward' }, correct: true, feedback: { zh: '对。兵直着走，斜着吃。正前方有子时，兵不能前进，也不能吃它。', en: 'Right. Pawns move straight but capture diagonally. A piece directly in front blocks the pawn, and the pawn cannot take it.' } },
      { text: { zh: '向前直走一格', en: 'One square straight forward' }, feedback: { zh: '兵向前直走只能走到空格上。正前方的子会挡住兵，而不是被吃掉。', en: 'A pawn moves straight only onto an empty square. A piece in front blocks it; it cannot be captured that way.' } },
      { text: { zh: '向任意方向一格', en: 'One square in any direction' }, feedback: { zh: '那是王的走法。兵永远不能后退，也不能横走。', en: 'That is how the king moves. A pawn never moves backwards or sideways.' } },
    ] },
    reviewPrompts: [
      { zh: '说出兵的四条规则：走一格、第一步可走两格、斜吃、升变。', en: 'State the four pawn rules: one step, two steps on its first move, diagonal captures, promotion.' },
      { zh: '摆出一个可以吃过路兵的局面，说明为什么下一步之后就不能再吃了。', en: 'Set up a position where en passant is possible and explain why it is no longer allowed a move later.' },
      { zh: '想一个兵升变成马比升变成后更好的例子。', en: 'Think of a case where promoting to a knight is better than promoting to a queen.' },
    ],
  },
  castling: {
    practice: {
      fen: '4k3/8/8/8/2b5/8/8/R3K2R w KQ - 0 1',
      prompt: { zh: '王车易位。注意：只有一边可以易位。（点王，再点它要去的格子。）', en: 'Castle. Careful: only one side is allowed. (Tap the king, then its destination square.)' },
      accept: ['O-O-O'],
      illegal: ['O-O'],
      success: { zh: '对。c4 的黑象控制着 f1，王短易位时要经过 f1，所以不行；长易位经过的 d1、c1 都安全。', en: 'Right. The black bishop on c4 controls f1, and kingside castling would take the king across f1. Queenside castling crosses d1 and c1, which are safe.' },
    },
    ruling: {
      prompt: { zh: '王正在被将军。可以用易位来躲开将军吗？', en: 'Your king is in check. May you castle to get out of check?' },
      answer: { zh: '不可以。易位的条件是：王和这只车都没动过，中间没有子，王现在没有被将军，王经过和到达的格子也不能被对方控制。', en: 'No. To castle, neither the king nor that rook may have moved, the squares between them must be empty, the king may not be in check, and it may not cross or land on a square the opponent attacks.' },
    },
    quiz: { prompt: { zh: '短易位（O-O）之后，白王和白车分别在哪？', en: 'After kingside castling (O-O), where are the white king and rook?' }, choices: [
      { text: { zh: '王 g1，车 f1', en: 'King g1, rook f1' }, correct: true, feedback: { zh: '对。王向车的方向走两格，车跳到王的另一边。长易位（O-O-O）之后是王 c1、车 d1。', en: 'Right. The king moves two squares towards the rook and the rook jumps to its other side. After O-O-O it is king c1, rook d1.' } },
      { text: { zh: '王 h1，车 g1', en: 'King h1, rook g1' }, feedback: { zh: '王只走两格，到 g1；车跳到 f1。', en: 'The king moves only two squares, to g1, and the rook goes to f1.' } },
      { text: { zh: '王 f1，车 g1', en: 'King f1, rook g1' }, feedback: { zh: '车总是跳到王的另一边，挨着王。正确是王 g1、车 f1。', en: 'The rook always lands on the far side of the king, next to it: king g1, rook f1.' } },
    ] },
    reviewPrompts: [
      { zh: '不看课文，说出易位的全部条件。', en: 'List all the conditions for castling without looking.' },
      { zh: '摆出一个因为王要经过被控制的格子而不能易位的局面。', en: 'Set up a position where you cannot castle because the king would cross an attacked square.' },
      { zh: '车被攻击时还能易位吗？在棋盘上试一试，再说明原因。', en: 'Can you castle while the rook is attacked? Try it on the board and explain.' },
    ],
  },
  checkmate: {
    practice: {
      fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',
      prompt: { zh: '一步将死。小心：有一步后看起来很像，实际上是逼和。', en: 'Mate in one. Careful: one queen move looks similar but is stalemate.' },
      accept: ['Qg7#'],
      success: { zh: '对。后在 g7 将军，有 f6 的王保护，黑王无处可走。如果走 Qg6，黑王没被将军却无路可走，就成了逼和。', en: 'Right. The queen checks from g7, protected by the king on f6, and the black king has no square. Qg6 instead would leave it not in check but without a move: stalemate.' },
    },
    ruling: {
      prompt: { zh: '轮到黑方走，黑方没有被将军，但没有任何合法着。谁赢了？', en: 'It is Black\'s move. Black is not in check but has no legal move. Who wins?' },
      answer: { zh: '没有人赢。这叫逼和（无子可动），比赛以和棋结束。只有在被将军且无法解除时才是将死。', en: 'Nobody. This is stalemate and the game is a draw. It is only checkmate when the king is in check and the check cannot be escaped.' },
    },
    quiz: { prompt: { zh: '被将军时，有哪三种应对方法？', en: 'What are the three ways to get out of check?' }, choices: [
      { text: { zh: '走王、吃掉将军的子、挡住将军的线', en: 'Move the king, capture the checking piece, or block the line' }, correct: true, feedback: { zh: '对。三种都不行时就是将死。马的将军挡不住，双将只能走王。', en: 'Right. When none of them works, it is checkmate. A knight check cannot be blocked, and a double check can only be met by a king move.' } },
      { text: { zh: '易位、走王、认输', en: 'Castle, move the king, or resign' }, feedback: { zh: '被将军时不能易位。认输当然可以，但那不是解将。', en: 'You may not castle out of check. Resigning is allowed, of course, but it does not answer the check.' } },
      { text: { zh: '不理会将军，去吃对方更大的子', en: 'Ignore it and capture a bigger piece' }, feedback: { zh: '不允许。走完以后自己的王不能还在被将军，这样的走法是非法的。', en: 'Not allowed. A move that leaves your own king in check is illegal.' } },
    ] },
    reviewPrompts: [
      { zh: '用自己的话说明将军、将死和逼和的区别。', en: 'Explain in your own words the difference between check, checkmate and stalemate.' },
      { zh: '摆出一个马将军、只能走王才能解除的局面。', en: 'Set up a knight check that can only be answered by a king move.' },
      { zh: '摆出一个逼和的局面，再改动一个子，让它变成将死。', en: 'Set up a stalemate, then change one piece so that it becomes checkmate.' },
    ],
  },
  draws: {
    practice: {
      fen: '4k3/8/1b6/8/3Q4/8/8/6K1 b - - 0 1',
      prompt: { zh: '你执黑，少了很多子。找出一步棋，让双方剩下的子力都不可能将死对方。', en: 'You are Black and far behind. Find the move that leaves neither side enough material to mate.' },
      accept: ['Bxd4+'],
      success: { zh: '对。吃掉后以后，只剩王对王和一只象。一只象加王无法将死对方，这盘棋直接判和（子力不足）。', en: 'Right. After taking the queen only king and bishop against a lone king remain. A king and bishop cannot mate, so the game is drawn for insufficient material.' },
    },
    ruling: {
      prompt: { zh: '同一个局面（同一方走棋）第三次出现了。会怎么样？', en: 'The same position, with the same player to move, appears for the third time. What happens?' },
      answer: { zh: '可以申请和棋（三次重复）。在线对局通常由系统自动判和。另外还有五十回合规则：连续五十个回合双方都没有吃子、也没有走兵，就可以判和。', en: 'A draw may be claimed (threefold repetition); online, the system usually declares it automatically. There is also the fifty-move rule: fifty moves by each side with no capture and no pawn move allow a draw.' },
    },
    quiz: { prompt: { zh: '下面哪一种情况不是和棋？', en: 'Which of these is not a draw?' }, choices: [
      { text: { zh: '王加车对单王', en: 'King and rook against a lone king' }, correct: true, feedback: { zh: '对。王加车可以将死单王，这是基本杀法课里会学的。王加一象、王加一马都不行。', en: 'Right. King and rook can mate a lone king, as the Mates track shows. King and one bishop, or king and one knight, cannot.' } },
      { text: { zh: '王加一马对单王', en: 'King and knight against a lone king' }, feedback: { zh: '一匹马加王无法将死单王，属于子力不足，判和。', en: 'A king and one knight cannot mate a lone king: insufficient material, a draw.' } },
      { text: { zh: '逼和', en: 'Stalemate' }, feedback: { zh: '逼和就是和棋：没有被将军，却没有合法着。', en: 'Stalemate is a draw: no check, but no legal move either.' } },
    ] },
    reviewPrompts: [
      { zh: '说出五种和棋：逼和、子力不足、三次重复、五十回合、双方同意。', en: 'Name five kinds of draw: stalemate, insufficient material, threefold repetition, the fifty-move rule and agreement.' },
      { zh: '列出三种子力不足、无法将死的组合。', en: 'List three material combinations that cannot force or even allow mate.' },
      { zh: '落后很多时，怎样主动寻找逼和或重复局面的机会？举一个例子。', en: 'When you are far behind, how can you look for stalemate or repetition? Give an example.' },
    ],
  },
  notation: {
    practice: {
      fen: '4k3/8/8/8/8/5N2/8/1N2K3 w - - 0 1',
      prompt: { zh: '走出记作 Nbd2 的这一步。', en: 'Play the move written Nbd2.' },
      accept: ['Nbd2'],
      illegal: ['Nd2'],
      success: { zh: '对。两匹马都能走到 d2，所以要写出发的竖线 b 来区分：Nbd2 是 b1 的马。只写 Nd2 是不清楚的。', en: 'Right. Both knights can reach d2, so the starting file is added: Nbd2 is the knight from b1. Plain "Nd2" would be ambiguous.' },
    },
    ruling: {
      prompt: { zh: '“exd5”是什么意思？', en: 'What does "exd5" mean?' },
      answer: { zh: 'e 线上的兵吃掉 d5 上的子。兵不写字母，吃子用 x，最后是到达的格子。将军加 +，将死加 #，短易位写 O-O，长易位写 O-O-O。', en: 'The pawn on the e-file captures on d5. Pawns have no letter, x marks a capture, and the destination square comes last. Check adds +, mate adds #, kingside castling is O-O and queenside is O-O-O.' },
    },
    quiz: { prompt: { zh: '记谱中，马的字母是什么？', en: 'Which letter stands for the knight?' }, choices: [
      { text: { zh: 'N', en: 'N' }, correct: true, feedback: { zh: '对。K 已经给了王（King），所以马（Knight）用 N。其余是后 Q、车 R、象 B，兵不写字母。', en: 'Right. K is taken by the king, so the knight uses N. The others are Q for queen, R for rook and B for bishop; pawns have no letter.' } },
      { text: { zh: 'K', en: 'K' }, feedback: { zh: 'K 表示王。马用 N。', en: 'K is the king. The knight is N.' } },
      { text: { zh: 'H', en: 'H' }, feedback: { zh: '英文记谱里没有 H 这个棋子字母，h 只表示第八条竖线。马用 N。', en: 'There is no piece letter H in English notation; h is only the eighth file. The knight is N.' } },
    ] },
    reviewPrompts: [
      { zh: '把一盘你自己下过的棋的前十步用标准记谱法写下来。', en: 'Write the first ten moves of one of your own games in standard algebraic notation.' },
      { zh: '读出 1.e4 e5 2.Nf3 Nc6 3.Bb5，并在棋盘上走出来。', en: 'Read 1.e4 e5 2.Nf3 Nc6 3.Bb5 aloud and play it on the board.' },
      { zh: '什么时候需要在记谱中加上出发的竖线或横线？举一个例子。', en: 'When do you need to add the starting file or rank to a move? Give an example.' },
    ],
  },
  values: {
    practice: {
      fen: '6k1/b4ppp/3p4/4n3/3Q4/8/5PPP/6K1 w - - 0 1',
      prompt: { zh: '后可以吃好几个子。哪一个吃子能安全地赢得最多子力？', en: 'The queen can capture several things. Which capture safely wins the most material?' },
      accept: ['Qxa7'],
      success: { zh: '对。a7 的象值 3 个兵，而且没有保护。Qxe5 会被 d6 兵吃回（后 9 换马 3），Qxd6 只赢一个兵。', en: 'Right. The bishop on a7 is worth three pawns and undefended. Qxe5 loses the queen (9) for a knight (3) after dxe5, and Qxd6 wins only a pawn.' },
    },
    ruling: {
      prompt: { zh: '用一只车换对方的一只象，划算吗？', en: 'Is it a good deal to give a rook for a bishop?' },
      answer: { zh: '一般不划算。常用的价值是：兵 1，马 3，象 3，车 5，后 9。车换象少了大约 2 分，叫“丢半子”（失去交换）。价值只是参考，局面因素有时更重要。', en: 'Usually not. The common values are pawn 1, knight 3, bishop 3, rook 5, queen 9. Giving a rook for a bishop loses about two points, called losing the exchange. The values are a guide; the position can matter more.' },
    },
    quiz: { prompt: { zh: '开局最重要的原则是哪一组？', en: 'Which set of opening principles is right?' }, choices: [
      { text: { zh: '控制中心、尽快出动马和象、早点易位', en: 'Control the centre, develop knights and bishops quickly, castle early' }, correct: true, feedback: { zh: '对。还要记住：同一个子开局时不要走两次，也不要太早把后走出来。', en: 'Right. Also: do not move the same piece twice in the opening, and do not bring the queen out too early.' } },
      { text: { zh: '先把后走出来攻击', en: 'Bring the queen out first to attack' }, feedback: { zh: '后太早出来容易被对方的小子追着打，白白浪费步数。', en: 'An early queen is chased by the opponent\'s minor pieces and loses time.' } },
      { text: { zh: '先推边上的兵', en: 'Push the edge pawns first' }, feedback: { zh: '边兵对中心几乎没有影响，也不帮助出子。', en: 'Edge pawns hardly affect the centre and do not help development.' } },
    ] },
    reviewPrompts: [
      { zh: '不看课文，写出兵、马、象、车、后的常用价值。', en: 'Write down the usual values of pawn, knight, bishop, rook and queen without looking.' },
      { zh: '在你最近的一盘棋里找一次吃子，按子力价值算算是赚了还是亏了。', en: 'Find a capture in one of your recent games and work out from the values whether it gained or lost material.' },
      { zh: '说出三条开局原则，并在一盘对局的前十步里检查自己有没有做到。', en: 'Name three opening principles and check whether you followed them in the first ten moves of a game.' },
    ],
  },
} satisfies Record<string, FoundationExercise>

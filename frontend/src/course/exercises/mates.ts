import type { Bilingual } from '../pattern'

export interface CourseQuiz {
  prompt: Bilingual
  choices: { text: Bilingual; correct?: boolean; feedback: Bilingual }[]
}

export const mateExercises = {
  'kq-mate': { prompt: { zh: '王后杀单王时，最常见的失误是什么？', en: 'What is the most common mistake when mating with king and queen?' }, choices: [
    { text: { zh: '让后离对方的王太远', en: 'Keeping the queen too far from the enemy king' }, feedback: { zh: '后离得远一点并不危险，后的射程足够长。真正危险的是后离得太近，把对方的王所有的格子都占住却没有将军：那是逼和。', en: 'A distant queen is not the danger; it has plenty of range. The real danger is taking every square from the king without giving check: that is stalemate.' } },
    { text: { zh: '把对方的王困住却没有将军，造成逼和', en: 'Taking every square from the king without giving check (stalemate)' }, correct: true, feedback: { zh: '对。每走一步后，都要数一数对方的王还有没有合法着。没有合法着又没被将军，就是逼和，只能算和棋。', en: 'Right. After every queen move, count the king\'s legal moves. No legal move and no check is stalemate, which is only a draw.' } },
    { text: { zh: '用王去将军', en: 'Giving check with the king' }, feedback: { zh: '王永远不能将军，两个王也不能相邻。王的任务是保护后和控制格子。', en: 'A king can never give check, and the two kings can never stand next to each other. Your king\'s job is to protect the queen and take squares.' } },
  ] },
  'kr-box': { prompt: { zh: '王车杀单王，最后一步车沿底线将军时，自己的王通常站在哪里？', en: 'When the rook gives the final check along the edge, where does your king usually stand?' }, choices: [
    { text: { zh: '在对方王的正前方隔一格（对王）', en: 'Directly in front of the enemy king, one square apart (the opposition)' }, correct: true, feedback: { zh: '对。王控制了第二条线上的三个格子，车只需要负责底线。如果对方的王躲开对王，就用车走一步等着。', en: 'Right. Your king covers the three squares on the next line and the rook only has to cover the edge. If the king steps out of the opposition, make a waiting rook move.' } },
    { text: { zh: '在棋盘另一边保护车', en: 'On the other side of the board, guarding the rook' }, feedback: { zh: '车离对方的王远一点就不需要保护。王必须走过来，否则对方的王总能从车的旁边溜走。', en: 'A rook far from the enemy king needs no guard. Your king must come over, or the enemy king will always slip past the rook.' } },
    { text: { zh: '紧贴对方的王', en: 'Right next to the enemy king' }, feedback: { zh: '两个王永远不能相邻，这样的走法是非法的。对王是隔一格面对面。', en: 'Kings can never stand next to each other; that move is illegal. The opposition means facing each other with one square between.' } },
  ] },
  ladder: { prompt: { zh: '双车杀时，为什么车要离对方的王远一些？', en: 'In the two-rook ladder, why should the rooks stay far from the enemy king?' }, choices: [
    { text: { zh: '否则对方的王可以吃掉没有保护的车', en: 'Otherwise the king can capture an unprotected rook' }, correct: true, feedback: { zh: '对。两只车轮流将军时互相并不保护。车离王远，王够不着；如果王靠近了车，就把车平移到另一边。', en: 'Right. While the rooks take turns checking they do not protect each other. Far away, the king cannot reach them; if it comes close, shift the rook to the far side.' } },
    { text: { zh: '车走得越远，将军越有力', en: 'A rook checks harder from far away' }, feedback: { zh: '车的威力和距离无关，只要线路通畅就一样。远离是为了不被王吃掉。', en: 'A rook\'s power does not depend on distance as long as the line is open. Staying far is about not being captured.' } },
    { text: { zh: '规则要求车不能靠近王', en: 'The rules forbid rooks near the king' }, feedback: { zh: '没有这样的规则。车可以走到任何能到的格子，只是靠近了容易被吃。', en: 'There is no such rule. A rook may go to any square it can reach; close to the king it is simply easy to capture.' } },
  ] },
  'back-rank': { prompt: { zh: '怎样预防底线杀？', en: 'How do you prevent a back-rank mate?' }, choices: [
    { text: { zh: '给王留一个“透气孔”，比如走 h3 或 g3', en: 'Give the king an escape square ("luft"), for example with h3 or g3' }, correct: true, feedback: { zh: '对。王前的一个兵往前走一步，王就有了退路，底线上的将军不再致命。另一个办法是让一只车或后一直守住底线。', en: 'Right. One pawn step in front of the king gives it an exit, so a check on the back rank is no longer fatal. Keeping a rook or queen on the back rank also works.' } },
    { text: { zh: '把所有兵都留在原位', en: 'Keep every pawn on its starting square' }, feedback: { zh: '兵全部不动正是底线杀的成因：王被自己的兵挡住，没有退路。', en: 'Unmoved pawns are exactly what causes back-rank mates: the king is walled in by them.' } },
    { text: { zh: '尽早把车都调离底线', en: 'Move both rooks off the back rank early' }, feedback: { zh: '车离开底线后，底线就没人防守了，反而更容易被将死。', en: 'Once the rooks leave, nobody guards the back rank, which makes the mate easier.' } },
  ] },
  scholars: { prompt: { zh: '对手走了 Bc4 和 Qh5，瞄准 f7。哪一步防守最好？', en: 'Your opponent has played Bc4 and Qh5, aiming at f7. Which defence is best?' }, choices: [
    { text: { zh: 'Nf6，攻击白后', en: 'Nf6, attacking the queen' }, feedback: { zh: 'Nf6 没有保护 f7，白方直接 Qxf7#。先处理对方的威胁，再攻击对方。', en: 'Nf6 does not defend f7, and White mates with Qxf7#. Deal with the threat first, then attack.' } },
    { text: { zh: 'g6 或 Qe7，挡住或保护 f7', en: 'g6 or Qe7, blocking or guarding f7' }, correct: true, feedback: { zh: '对。g6 挡住后的斜线并赶走后，Qe7 同时保护 f7 和 e5。之后黑方出子更快，过早出动的白后反而浪费了时间。', en: 'Right. g6 blocks the diagonal and chases the queen, Qe7 guards both f7 and e5. Black then develops with gain of time against the early queen.' } },
    { text: { zh: 'a6，等一等', en: 'a6, waiting' }, feedback: { zh: 'a6 对 f7 毫无帮助，白方立刻 Qxf7#。', en: 'a6 does nothing for f7, and White mates at once with Qxf7#.' } },
  ] },
  smothered: { prompt: { zh: '闷杀里，是什么堵住了王的退路？', en: 'In a smothered mate, what blocks the king\'s escape?' }, choices: [
    { text: { zh: '王自己一方的棋子', en: 'The king\'s own pieces' }, correct: true, feedback: { zh: '对。马的将军不能被阻挡，只要王四周都是自己的子，又吃不到马，就是将死。弃后往往就是为了把对方的车引到最后一个空格上。', en: 'Right. A knight check cannot be blocked, so if every square around the king holds its own pieces and the knight cannot be taken, it is mate. The queen sacrifice lures a rook onto the last free square.' } },
    { text: { zh: '进攻方的后', en: 'The attacker\'s queen' }, feedback: { zh: '闷杀的最后一步通常只有马在将军，后多半已经弃掉了。', en: 'At the end of a smothered mate usually only the knight is attacking; the queen has often been sacrificed.' } },
    { text: { zh: '棋盘的边线', en: 'The edge of the board' }, feedback: { zh: '王在角落确实有关系，但关键是剩下的格子全被自己的子占住。', en: 'The corner helps, but the point is that the remaining squares are all occupied by the king\'s own pieces.' } },
  ] },
  arabian: { prompt: { zh: '阿拉伯杀中，马同时完成了哪两件事？', en: 'In the Arabian mate, which two jobs does the knight do?' }, choices: [
    { text: { zh: '保护车，并控制角落旁边的格子', en: 'It protects the rook and covers the square beside the corner' }, correct: true, feedback: { zh: '对。车贴身将军时王很想吃车，马让这一步变成非法；同时马还看住了车照顾不到的那一格。', en: 'Right. The king would love to take the rook next to it; the knight makes that illegal and also covers the one square the rook does not reach.' } },
    { text: { zh: '将军，并保护己方的王', en: 'It gives check and protects its own king' }, feedback: { zh: '将军的是车，不是马。马在这个杀法里负责保护和封锁。', en: 'The rook gives the check, not the knight. Here the knight protects and blocks.' } },
    { text: { zh: '挡住对方的车', en: 'It blocks an enemy rook' }, feedback: { zh: '这个杀法里马不需要挡什么，它的作用是保护车和控制一格。', en: 'The knight does not need to block anything here; it protects the rook and takes a square.' } },
  ] },
  anastasia: { prompt: { zh: '安娜斯塔西娅杀中，马站在哪里最关键？', en: 'In Anastasia\'s mate, where does the knight stand?' }, choices: [
    { text: { zh: '离王一格的斜前方，控制王旁边的两格', en: 'Diagonally near the king, covering the two squares beside it on the next file' }, correct: true, feedback: { zh: '对。例如王在 h7，马在 e7 控制 g8 和 g6；王自己的 g7 兵堵住第三格，车或后再沿 h 线将军。', en: 'Right. For example with the king on h7, a knight on e7 covers g8 and g6, the king\'s own g7 pawn blocks the third square, and a rook or queen checks down the h-file.' } },
    { text: { zh: '贴着王将军', en: 'Next to the king, giving check' }, feedback: { zh: '最后一步将军的是车或后，马负责封住格子。', en: 'The final check comes from the rook or queen; the knight takes squares away.' } },
    { text: { zh: '在自己的底线防守', en: 'On its own back rank, defending' }, feedback: { zh: '马在自己的底线控制不到对方王旁边的格子，这个杀法就不成立。', en: 'From its own back rank the knight cannot reach the squares near the enemy king, so the pattern does not work.' } },
  ] },
  boden: { prompt: { zh: '博登杀最常在什么局面下出现？', en: 'When does Boden\'s mate usually happen?' }, choices: [
    { text: { zh: '对方长易位后，b 兵或 d 线附近被打开或堵住', en: 'After the opponent castles queenside and the squares near b7 or d7 are opened or blocked' }, correct: true, feedback: { zh: '对。长易位后王在 c8，穿过 b7 和 c7 的两条交叉斜线就是危险线路。王旁边的 d7、d8 被自己的子占住时尤其危险。', en: 'Right. With the king on c8 after queenside castling, the crossing diagonals through b7 and c7 are the danger lines, especially when d7 and d8 hold the king\'s own pieces.' } },
    { text: { zh: '只在残局里，棋盘上只剩两只象', en: 'Only in endgames with just two bishops left' }, feedback: { zh: '博登杀通常发生在中局，防守方的子还很多，正是这些子堵住了王。', en: 'It usually happens in the middlegame, while the defender still has many pieces; those pieces are what block the king.' } },
    { text: { zh: '两只象在同一条斜线上', en: 'When both bishops are on the same diagonal' }, feedback: { zh: '博登杀的两只象在交叉的斜线上；在相邻的平行斜线上叫双象杀。', en: 'In Boden\'s mate the bishops are on crossing diagonals; on neighbouring parallel diagonals it is called a double-bishop mate.' } },
  ] },
  legal: { prompt: { zh: '面对莱加尔陷阱 Nxe5，黑方应该怎么做？', en: 'How should Black answer the Légal trap Nxe5?' }, choices: [
    { text: { zh: '吃掉白后，多一个后', en: 'Take the queen and be a queen up' }, feedback: { zh: '吃后之后 Bxf7+ Ke7 Nd5# 直接将死。看到对手白送大子时，先问一句：为什么？', en: 'After taking the queen, Bxf7+ Ke7 Nd5# mates at once. When your opponent gives away a big piece, ask why first.' } },
    { text: { zh: '走 dxe5 吃马，只少一个兵', en: 'Play dxe5, taking the knight and losing only a pawn' }, correct: true, feedback: { zh: '对。dxe5 之后白方用后吃 g4 象，黑方少一个兵，但不会被将死。', en: 'Right. After dxe5 White takes the g4 bishop with the queen; Black is a pawn down but not mated.' } },
    { text: { zh: '走 Ke7，先躲开', en: 'Play Ke7 to step aside' }, feedback: { zh: 'Ke7 解决不了任何问题：白方先把后救走，黑方白丢一个兵，还失去了易位的权利。', en: 'Ke7 solves nothing: White simply saves the queen, and Black has lost a pawn and the right to castle.' } },
  ] },
  opera: { prompt: { zh: '歌剧院杀里，为什么黑王不能吃掉 d8 的车？', en: 'In the Opera mate, why can the king not take the rook on d8?' }, choices: [
    { text: { zh: '因为 g5 象从斜线保护车', en: 'Because the g5 bishop protects it along the diagonal' }, correct: true, feedback: { zh: '对。g5 象经过 f6、e7 保护 d8，同时控制 e7。没有这只象，黑王就能吃车。', en: 'Right. The g5 bishop guards d8 through f6 and e7 and also covers e7. Without it the king could simply take the rook.' } },
    { text: { zh: '因为王被将军时不能吃子', en: 'Because a king in check cannot capture' }, feedback: { zh: '王被将军时可以吃掉将军的子，只要那个子没有保护。这里的关键是车有保护。', en: 'A king in check may capture the checking piece as long as it is unprotected. The point here is that the rook is protected.' } },
    { text: { zh: '因为另一只白车在 d1 保护它', en: 'Because the other white rook protects it from d1' }, feedback: { zh: '最后的局面里 d1 已经没有车了：一只白车在 d7 换掉了，另一只就是 d8 的车。保护它的是 g5 象。', en: 'In the final position there is no rook on d1: one white rook was traded on d7 and the other is the one on d8. The g5 bishop is the protector.' } },
  ] },
  morphy: { prompt: { zh: '莫菲杀和皮尔斯伯里杀有什么区别？', en: 'What is the difference between Morphy\'s mate and Pillsbury\'s mate?' }, choices: [
    { text: { zh: '莫菲杀是象将军、车封线；皮尔斯伯里杀是车将军、象管角格', en: 'In Morphy\'s mate the bishop checks and the rook seals a file; in Pillsbury\'s the rook checks and the bishop holds the corner' }, correct: true, feedback: { zh: '对。两个杀法都用车和象，只是哪枚子将军、哪枚子封锁换了过来。', en: 'Right. Both use a rook and a bishop; they only swap which piece checks and which one blocks.' } },
    { text: { zh: '莫菲杀需要后，皮尔斯伯里杀不需要', en: 'Morphy\'s mate needs a queen and Pillsbury\'s does not' }, feedback: { zh: '两个杀法的最后一步都只靠车和象。课上的后只是用来弃掉、打开线路的。', en: 'Both final positions need only a rook and a bishop. The lesson\'s queen is only there to be sacrificed and open the lines.' } },
    { text: { zh: '两个杀法都要求王在棋盘中央', en: 'Both need the king in the centre' }, feedback: { zh: '恰好相反：两个杀法里王都在角落或角落旁边，棋盘的边线帮了进攻方的忙。', en: 'The opposite: in both, the king is in or next to the corner, and the edge of the board does part of the work.' } },
  ] },
  hook: { prompt: { zh: '钩形杀里，为什么黑王不能吃掉 f6 的马？', en: 'In the hook mate, why can the king not take the knight on f6?' }, choices: [
    { text: { zh: '因为 e5 兵保护马', en: 'Because the e5 pawn protects it' }, correct: true, feedback: { zh: '对。兵是链条的最后一环：兵护马，马护车。少了这个兵，王就能吃马逃出去。', en: 'Right. The pawn is the last link of the chain: pawn guards knight, knight guards rook. Without it the king takes the knight and escapes.' } },
    { text: { zh: '因为马在将军', en: 'Because the knight is giving check' }, feedback: { zh: '将军的是车，不是马。马的任务是保护车和控制格子。', en: 'The rook gives check, not the knight. The knight protects the rook and covers squares.' } },
    { text: { zh: '因为王不能斜着走', en: 'Because the king cannot move diagonally' }, feedback: { zh: '王可以向任何方向走一格，包括斜着走。它不能吃马，只是因为马有保护。', en: 'The king moves one square in any direction, diagonals included. It cannot take the knight only because the knight is protected.' } },
  ] },
  damiano: { prompt: { zh: '达米亚诺杀里，g6 兵起什么作用？', en: 'What does the g6 pawn do in Damiano\'s mate?' }, choices: [
    { text: { zh: '它保护 h7 的后，让王不能吃后', en: 'It protects the queen on h7 so the king cannot take it' }, correct: true, feedback: { zh: '对。没有 g6 兵，后到 h7 将军只会被王吃掉。所以防守方最好的办法常常是 fxg6 吃掉这个兵。', en: 'Right. Without the g6 pawn, a queen check on h7 is simply captured. That is why the defender often answers with fxg6.' } },
    { text: { zh: '它在将军', en: 'It gives the check' }, feedback: { zh: '将军的是后。g6 的兵只攻击 f7 和 h7，并不攻击 g8 的王。', en: 'The queen gives the check. A pawn on g6 only attacks f7 and h7, not the king on g8.' } },
    { text: { zh: '它挡住黑方的车', en: 'It blocks a black rook' }, feedback: { zh: 'g6 兵没有挡住什么，它的任务是保护后。', en: 'The pawn blocks nothing; its job is to protect the queen.' } },
  ] },
  epaulette: { prompt: { zh: '肩章杀里，为什么后不需要保护？', en: 'In the epaulette mate, why does the queen need no protection?' }, choices: [
    { text: { zh: '后离王隔一格，王够不着它', en: 'It stands two squares from the king, out of reach' }, correct: true, feedback: { zh: '对。王只能走一格，后隔着一格将军，王吃不到；王的退路又被自己的子堵住了。', en: 'Right. The king moves only one square, so it cannot reach the queen, and its own pieces block the way out.' } },
    { text: { zh: '因为有一只车保护它', en: 'Because a rook protects it' }, feedback: { zh: '这个杀法里后不需要任何保护。真正帮了进攻方的，是王两边它自己的子。', en: 'In this mate the queen needs no protector at all. What helps the attacker are the king\'s own pieces on both sides.' } },
    { text: { zh: '因为将军的子不能被吃', en: 'Because a checking piece cannot be captured' }, feedback: { zh: '将军的子是可以被吃掉的，只要有子够得着。这里是因为黑王和其他黑子都够不着 e6。', en: 'A checking piece can be captured if something reaches it. Here neither the king nor any other black piece can reach e6.' } },
  ] },
  dovetail: { prompt: { zh: '鸽尾杀和燕尾杀有什么共同点？', en: 'What do the dovetail and the swallow\'s tail have in common?' }, choices: [
    { text: { zh: '受保护的后贴身将军，后够不到的两格被王自己的子堵住', en: 'A protected queen checks next to the king, and the two squares it cannot reach hold the king\'s own pieces' }, correct: true, feedback: { zh: '对。区别只在于后是从斜线来（鸽尾杀），还是从正面来（燕尾杀）。', en: 'Right. The only difference is whether the queen comes from the diagonal (dovetail) or face to face (swallow\'s tail).' } },
    { text: { zh: '后都在王前面隔一格将军', en: 'In both the queen checks from two squares away' }, feedback: { zh: '隔一格将军的是肩章杀。鸽尾杀和燕尾杀里后都贴着王，所以必须有保护。', en: 'Checking from two squares away is the epaulette mate. In the dovetail and the swallow\'s tail the queen touches the king, so it must be protected.' } },
    { text: { zh: '都需要两只车', en: 'Both need two rooks' }, feedback: { zh: '堵住王的可以是它自己的任何子：车、象、兵都行。课上的鸽尾杀用的是车和兵。', en: 'Any of the king\'s own pieces can do the blocking: rooks, bishops or pawns. The lesson\'s dovetail uses a rook and a pawn.' } },
  ] },
} satisfies Record<string, CourseQuiz>

export const mateReviewExercises = {
  'kq-mate': [
    { zh: '在空棋盘上摆出白王 c5、白后 h1、黑王 b8，不看课文走出将死，并在每一步后数一数黑王还有几个合法着。', en: 'Set up White Kc5, Qh1 and Black Kb8 on an empty board. Mate without the lesson, counting Black\'s legal moves after each of your moves.' },
    { zh: '找出至少两个会造成逼和的后着，写下为什么它们不是将死。', en: 'Find at least two queen moves that would cause stalemate and write down why they are not mate.' },
    { zh: '用自己的话说明：为什么后一个人将不死单王，一定需要王的帮助？', en: 'Explain in your own words why the queen cannot mate a lone king without help from your king.' },
  ],
  'kr-box': [
    { zh: '摆出白王 a5、白车 h1、黑王 b8，不看课文走出三步杀。', en: 'Set up White Ka5, Rh1 and Black Kb8, and find the mate in three without the lesson.' },
    { zh: '说明“对王”是什么意思，并在棋盘上摆出一个例子。', en: 'Explain what "the opposition" means and set up an example on the board.' },
    { zh: '当对方的王躲开对王时，车怎样走一步“等着”？举一个例子。', en: 'When the enemy king steps out of the opposition, how does a waiting rook move help? Give an example.' },
  ],
  ladder: [
    { zh: '从黑王 e5、白车 a1 和 b2 开始，用双车把黑王逼到边线上将死。', en: 'Starting with Black Ke5 and White rooks on a1 and b2, drive the king to the edge and mate it.' },
    { zh: '如果黑王靠近其中一只车，你怎么办？在棋盘上演示一次。', en: 'What do you do when the king comes close to one of the rooks? Show it once on the board.' },
    { zh: '把双车换成一后一车，再做一次梯子杀。', en: 'Replace the two rooks with a queen and a rook and do the ladder again.' },
  ],
  'back-rank': [
    { zh: '在自己最近的对局里找一个底线没有“透气孔”的时刻，写下对手能不能利用它。', en: 'Find a moment in one of your recent games where your king had no escape square, and note whether your opponent could have used it.' },
    { zh: '摆出一个底线杀的局面，然后只改动一个兵，让底线杀不再成立。', en: 'Set up a back-rank mate, then change a single pawn so that it no longer works.' },
    { zh: '说明“进攻子多于防守子”在底线上是什么意思，并举一个例子。', en: 'Explain what "more attackers than defenders" means on the back rank and give an example.' },
  ],
  scholars: [
    { zh: '不看课文，分别走出四步杀和二步杀的完整着法。', en: 'Play out the full move orders of Scholar\'s Mate and Fool\'s Mate without the lesson.' },
    { zh: '在 1.e4 e5 2.Bc4 Nc6 3.Qh5 之后，找出两种保护 f7 的走法，并说明各自的好处。', en: 'After 1.e4 e5 2.Bc4 Nc6 3.Qh5, find two ways to protect f7 and explain what each one gains.' },
    { zh: '说明开局时为什么 f7（白方是 f2）是最弱的一格。', en: 'Explain why f7 (f2 for White) is the weakest square at the start of the game.' },
  ],
  smothered: [
    { zh: '不看课文，从课上的开始局面走出完整的闷杀。', en: 'Play the full smothered mate from the lesson\'s starting position without looking.' },
    { zh: '说明为什么双将之后只能走王。', en: 'Explain why a king move is the only answer to a double check.' },
    { zh: '把局面换到棋盘另一侧（王在 a8），再摆出一次闷杀。', en: 'Move the pattern to the other side of the board (king on a8) and set up a smothered mate there.' },
  ],
  arabian: [
    { zh: '摆出阿拉伯杀，然后拿掉马，看看黑王怎样逃脱。', en: 'Set up an Arabian mate, then remove the knight and see how the king escapes.' },
    { zh: '把同一个杀法放到另外三个角落，各摆一次。', en: 'Set the same mate up in each of the other three corners.' },
    { zh: '说明为什么车贴身将军时必须有保护。', en: 'Explain why a rook checking right next to the king must be protected.' },
  ],
  anastasia: [
    { zh: '不看课文，走出课上的三步杀，并说明每一步的作用。', en: 'Play the lesson\'s mate in three without looking and explain what each move does.' },
    { zh: '把马拿走，看看黑王从哪一格逃走。', en: 'Remove the knight and find the square the king escapes to.' },
    { zh: '用后代替车做最后一步将军，再摆一次安娜斯塔西娅杀。', en: 'Set up Anastasia\'s mate again with a queen instead of the rook giving the final check.' },
  ],
  boden: [
    { zh: '不看课文，走出课上的两步杀，并说明 f4 象控制了哪些格子。', en: 'Play the lesson\'s mate in two without looking and name the squares the f4 bishop controls.' },
    { zh: '分别摆出一个博登杀和一个双象杀，说明两者的区别。', en: 'Set up one Boden\'s mate and one double-bishop mate and explain the difference.' },
    { zh: '长易位之后，哪些格子最怕对方的象？在棋盘上标出来。', en: 'After queenside castling, which squares are most exposed to enemy bishops? Mark them on the board.' },
  ],
  legal: [
    { zh: '不看课文，走出莱加尔杀的完整着法。', en: 'Play out Légal\'s mate in full without the lesson.' },
    { zh: '说明为什么 Bg4 对 f3 马的牵制不是“绝对牵制”。', en: 'Explain why the Bg4 pin on the f3 knight is not an absolute pin.' },
    { zh: '在 Nxe5 之后找出黑方最好的应着，并算出之后双方的子力。', en: 'After Nxe5, find Black\'s best reply and count the material afterwards.' },
  ],
  opera: [
    { zh: '不看课文，从 16.Qb8+ 开始走出最后两步。', en: 'Play the last two moves from 16.Qb8+ without looking.' },
    { zh: '说明 Bg5 和 Bb5 两次牵制在这盘棋里各起了什么作用。', en: 'Explain what the two pins, Bg5 and Bb5, did in this game.' },
    { zh: '换成黑方进攻 e1 的白王，摆出一次歌剧院杀。', en: 'Set up an Opera mate with Black attacking the king on e1.' },
  ],
  morphy: [
    { zh: '不看课文，走出课上的两步杀，并说明黑方不吃后时怎样将死。', en: 'Play the lesson\'s mate in two without looking, and show the mate if Black does not take the queen.' },
    { zh: '把莫菲杀里车和象的分工互换，摆出一个皮尔斯伯里杀。', en: 'Swap the jobs of the rook and bishop from Morphy\'s mate and set up a Pillsbury\'s mate.' },
    { zh: '说明为什么 1.Bxf6 不行，而 1.Qxf6 可以。', en: 'Explain why 1.Bxf6 fails while 1.Qxf6 works.' },
  ],
  hook: [
    { zh: '不看课文，走出课上的两步杀，并说明 1.Nf6 威胁什么。', en: 'Play the lesson\'s mate in two without looking and say what 1.Nf6 threatens.' },
    { zh: '拿掉 e5 兵，看看黑王怎样逃脱。', en: 'Remove the e5 pawn and find how the king escapes.' },
    { zh: '说明钩形杀和阿拉伯杀有什么相同、有什么不同。', en: 'Explain what the hook mate and the Arabian mate have in common and how they differ.' },
  ],
  damiano: [
    { zh: '不看课文，走出课上的三步杀，并说明为什么要先弃车。', en: 'Play the lesson\'s mate in three without looking and explain why the rook is sacrificed first.' },
    { zh: '把 g6 兵换成 f6 兵，摆出一个洛利杀。', en: 'Replace the g6 pawn with a pawn on f6 and set up Lolli\'s mate.' },
    { zh: '说明 1.Qh3 为什么不行：黑方怎样防守？', en: 'Explain why 1.Qh3 fails: how does Black defend?' },
  ],
  epaulette: [
    { zh: '不看课文，走出课上的两步杀，并说明黑王为什么只能退到 e8。', en: 'Play the lesson\'s mate in two without looking and explain why the king can only go back to e8.' },
    { zh: '在棋盘侧边，用兵当“肩章”摆一次肩章杀。', en: 'Set up an epaulette mate on the side edge, with pawns as the epaulettes.' },
    { zh: '说明为什么 1.Qe6+ 不行。', en: 'Explain why 1.Qe6+ fails.' },
  ],
  dovetail: [
    { zh: '不看课文，走出课上的两步杀，并说出 b7 马的两个作用。', en: 'Play the lesson\'s mate in two without looking and name the b7 knight\'s two jobs.' },
    { zh: '说明为什么 1.Qd6+ 不行。', en: 'Explain why 1.Qd6+ fails.' },
    { zh: '分别摆出一个鸽尾杀和一个燕尾杀，标出后够不到的两格。', en: 'Set up one dovetail and one swallow\'s tail and mark the two squares the queen cannot reach.' },
  ],
} satisfies Record<keyof typeof mateExercises, Bilingual[]>

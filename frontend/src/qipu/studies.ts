// Two annotated learning lines for the Library: short opening skeletons with a note on every move and
// one side branch each. Our own text. Moves are SAN; publicQipu.ts converts them through the move generator.
// A `variations` entry on move k is an alternative to move k + 1 (the reply), as in qipu/format.ts.
import type { LocalizedText } from './format'

export interface StudyMove extends LocalizedText {
  san: string
  variations?: StudyMove[][]
}

export interface LibraryStudy {
  id: string
  title: LocalizedText
  summary: LocalizedText
  /** ECO code of the line's final book position; tested against the shipped book */
  eco: string
  line: StudyMove[]
}

export const libraryStudies: LibraryStudy[] = [
  {
    id: 'italian-pianissimo',
    title: { en: 'Italian Game: the quiet main line', zh: '意大利开局：平稳主线' },
    summary: {
      en: 'Six moves each of the classic plan: centre pawn, knights, bishops, castle. Every move has a short note, plus one branch (the Two Knights Defence).',
      zh: '经典出子计划的前六个回合：中心兵、马、象、易位。每一步都有简短批注，另附一个分支（双马防御）。',
    },
    eco: 'C54',
    line: [
      { san: 'e4', en: 'Takes the centre and opens lines for the queen and the king\'s bishop.', zh: '占领中心，同时为后和王翼象打开线路。' },
      { san: 'e5', en: 'Black claims an equal share of the centre.', zh: '黑方同样在中心占据一席之地。' },
      { san: 'Nf3', en: 'Develops with a threat: the e5 pawn is attacked.', zh: '出子并带威胁：攻击 e5 兵。' },
      { san: 'Nc6', en: 'Defends e5 while developing a piece.', zh: '一边出子一边保护 e5。' },
      {
        san: 'Bc4', en: 'The bishop aims at f7, the weakest square near Black\'s king.', zh: '象瞄准 f7，这是黑王附近最薄弱的格子。',
        variations: [[
          { san: 'Nf6', en: 'Branch: the Two Knights Defence. Black hits e4 at once instead of copying White\'s bishop move.', zh: '分支：双马防御。黑方不模仿白方出象，而是立刻攻击 e4。' },
        ]],
      },
      { san: 'Bc5', en: 'Black mirrors White: this bishop eyes f2.', zh: '黑方对称应对：这个象瞄准 f2。' },
      { san: 'O-O', en: 'Castle early: the king is safe and the rook moves towards the centre.', zh: '尽早易位：王安全了，车也靠向中心。' },
      { san: 'Nf6', en: 'Another piece out, and now e4 is attacked.', zh: '又出一个子，现在 e4 受到攻击。' },
      { san: 'd3', en: 'A quiet move that guards e4 and frees the c1 bishop. This slow plan is called the Giuoco Pianissimo, "the very quiet game".', zh: '平稳的一步：保护 e4，并为 c1 的象让路。这种缓慢的下法叫“极慢意大利”（Giuoco Pianissimo）。' },
      { san: 'd6', en: 'Black does the same and supports e5.', zh: '黑方如法炮制，支持 e5。' },
      { san: 'c3', en: 'Prepares d4 later and gives the bishop a retreat on c2.', zh: '为以后挺 d4 做准备，也给象留出 c2 这个退路。' },
      { san: 'O-O', en: 'Both kings are safe. Next: bring out the last pieces and choose a pawn break (d4 for White; d5 or f5 for Black).', zh: '双方的王都安全了。接下来出动剩下的子，并选择兵的突破（白方 d4，黑方 d5 或 f5）。' },
    ],
  },
  {
    id: 'qgd-orthodox',
    title: { en: 'Queen\'s Gambit Declined: the Orthodox Defence', zh: '后翼弃兵拒绝：正统防御' },
    summary: {
      en: 'The most classical answer to 1.d4: Black holds d5 with ...e6 and develops calmly. Notes on every move, plus one branch (the Queen\'s Gambit Accepted).',
      zh: '应对 1.d4 最经典的下法：黑方用 …e6 守住 d5，平稳出子。每一步都有批注，另附一个分支（后翼弃兵接受）。',
    },
    eco: 'D60',
    line: [
      { san: 'd4', en: 'Takes the centre; the queen already protects this pawn.', zh: '占领中心；这个兵已经有后保护。' },
      { san: 'd5', en: 'Stops e4 and claims central space.', zh: '阻止 e4，同时争夺中心空间。' },
      {
        san: 'c4', en: 'The Queen\'s Gambit: White offers the c-pawn to pull Black\'s d-pawn away from the centre.', zh: '后翼弃兵：白方送出 c 兵，想把黑方的 d 兵从中心引开。',
        variations: [[
          { san: 'dxc4', en: 'Branch: the Queen\'s Gambit Accepted. Black takes the pawn but usually gives it back; White gets a free hand in the centre.', zh: '分支：后翼弃兵接受。黑方吃兵，但通常会还回去；白方则在中心获得行动自由。' },
        ]],
      },
      { san: 'e6', en: 'Declines the gambit and holds d5 firmly. The price: the c8 bishop is shut in behind e6.', zh: '拒绝弃兵，牢牢守住 d5。代价是 c8 的象被 e6 兵挡在里面。' },
      { san: 'Nc3', en: 'More pressure on d5.', zh: '进一步向 d5 施压。' },
      { san: 'Nf6', en: 'Develops and guards d5 again.', zh: '出子，同时再次保护 d5。' },
      { san: 'Bg5', en: 'Pins the knight to the queen, so it defends d5 less well.', zh: '把马牵制在后前面，削弱它对 d5 的保护。' },
      { san: 'Be7', en: 'Breaks the pin calmly.', zh: '平静地解除牵制。' },
      { san: 'e3', en: 'Opens the f1 bishop and keeps the centre solid.', zh: '为 f1 的象让路，同时保持中心稳固。' },
      { san: 'O-O', en: 'Black castles early.', zh: '黑方尽早易位。' },
      { san: 'Nf3', en: 'The last knight comes out; Rc1 and Bd3 often follow.', zh: '最后一匹马出动；之后常走 Rc1 和 Bd3。' },
      { san: 'Nbd7', en: 'The Orthodox Defence. Black will free the game with ...c5, or ...dxc4 and ...e5, which also lets the c8 bishop out.', zh: '正统防御。黑方之后会用 …c5，或 …dxc4 再 …e5 来解放局面，同时放出 c8 的象。' },
    ],
  },
]

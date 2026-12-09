import { foundationLessons } from './foundation'
import { mateLessons } from './mates'
import type { Bilingual } from './pattern'

export interface CurriculumStage {
  id: string
  number: number
  title: Bilingual
  level: Bilingual
  summary: Bilingual
  /** Open stages: the real lesson titles. Coming-soon stages: the planned topics. */
  lessons: Bilingual[]
  /** Only open stages have a path. A stage opens when its positions are validated by the move generator. */
  path?: string
}

export const curriculumStages: CurriculumStage[] = [
  {
    id: 'foundation', number: 1, path: '/course/foundation',
    title: { zh: '规则与记谱', en: 'Rules and notation' }, level: { zh: '零基础', en: 'Complete beginner' },
    summary: { zh: '棋盘、每个棋子的走法、兵的特殊规则、易位、将死与和棋，以及怎样记录一盘棋。', en: 'The board, how every piece moves, the special pawn rules, castling, checkmate and draws, and how to write a game down.' },
    lessons: foundationLessons.map((lesson) => lesson.title),
  },
  {
    id: 'mates', number: 2, path: '/course/mates',
    title: { zh: '基本杀法', en: 'Basic checkmates' }, level: { zh: '入门', en: 'Beginner' },
    summary: { zh: '从王后杀、王车杀到底线杀、闷杀等常见将死图形，每一课都在棋盘上逐步走出来。', en: 'From king-and-queen and king-and-rook mates to back-rank, smothered and other classic patterns, each played out move by move.' },
    lessons: mateLessons.map((lesson) => lesson.title),
  },
  {
    id: 'tactics', number: 3,
    title: { zh: '基本战术', en: 'Basic tactics' }, level: { zh: '入门进阶', en: 'Advanced beginner' },
    summary: { zh: '用一步棋同时制造两个威胁，或者利用对方棋子之间的关系赢得子力。', en: 'Making two threats with one move, and winning material from how the opponent\'s pieces stand.' },
    lessons: [
      { zh: '捉双', en: 'Forks' }, { zh: '牵制', en: 'Pins' }, { zh: '串击', en: 'Skewers' }, { zh: '闪击', en: 'Discovered attacks' },
      { zh: '引离与引入', en: 'Deflection and decoy' }, { zh: '消除保护', en: 'Removing the defender' }, { zh: '过载', en: 'Overloading' }, { zh: '中间着', en: 'In-between moves' },
    ],
  },
  {
    id: 'opening', number: 4,
    title: { zh: '开局', en: 'Openings' }, level: { zh: '体系建立', en: 'Building a repertoire' },
    summary: { zh: '理解主要开局的想法，而不只是背着法。', en: 'The ideas behind the main openings, not just the moves.' },
    lessons: [
      { zh: '开局原则：意大利开局', en: 'Opening principles: the Italian Game' }, { zh: '西班牙开局', en: 'The Ruy Lopez' }, { zh: '西西里防御', en: 'The Sicilian Defence' },
      { zh: '法兰西防御与卡罗-康防御', en: 'The French and Caro-Kann' }, { zh: '后翼弃兵', en: 'The Queen\'s Gambit' }, { zh: '印度防御体系', en: 'The Indian defences' },
    ],
  },
  {
    id: 'middlegame-evaluation', number: 5,
    title: { zh: '中局形势判断', en: 'Judging the middlegame' }, level: { zh: '中级', en: 'Intermediate' },
    summary: { zh: '比较子力、空间、兵形和王的安全，找出双方的强点和弱点。', en: 'Comparing material, space, pawn structure and king safety to find each side\'s strengths and weaknesses.' },
    lessons: [
      { zh: '子力与活动性', en: 'Material and activity' }, { zh: '兵形：孤兵、叠兵、通路兵', en: 'Pawn structure: isolated, doubled and passed pawns' },
      { zh: '好象与坏象', en: 'Good and bad bishops' }, { zh: '开放线与前哨', en: 'Open files and outposts' }, { zh: '王的安全', en: 'King safety' },
    ],
  },
  {
    id: 'middlegame-plans', number: 6,
    title: { zh: '中局计划', en: 'Middlegame plans' }, level: { zh: '中高级', en: 'Upper intermediate' },
    summary: { zh: '把形势判断变成计划：进攻、突破和转入有利残局。', en: 'Turning an assessment into a plan: attacks, pawn breaks and converting to a good endgame.' },
    lessons: [
      { zh: '少数兵进攻', en: 'The minority attack' }, { zh: '王翼兵暴', en: 'The kingside pawn storm' }, { zh: '第七横线上的车', en: 'Rooks on the seventh rank' },
      { zh: '弃半子', en: 'The exchange sacrifice' }, { zh: '转入残局', en: 'Simplifying into an endgame' },
    ],
  },
  {
    id: 'endgames', number: 7,
    title: { zh: '实用残局', en: 'Practical endgames' }, level: { zh: '中高级', en: 'Upper intermediate' },
    summary: { zh: '王兵残局和车兵残局里必须知道的定式。', en: 'The positions every player needs in pawn endgames and rook endgames.' },
    lessons: [
      { zh: '王兵对王：对王与关键格', en: 'King and pawn against king: opposition and key squares' }, { zh: '兵的正方形', en: 'The rule of the square' },
      { zh: '卢塞纳局面', en: 'The Lucena position' }, { zh: '菲利多尔局面', en: 'The Philidor position' }, { zh: '后对兵', en: 'Queen against pawn' },
    ],
  },
  {
    id: 'practice', number: 8,
    title: { zh: '计算、实战与复盘', en: 'Calculation, play and review' }, level: { zh: '综合运用', en: 'Putting it together' },
    summary: { zh: '找候选着、走棋前检查、用好时间，并在赛后用引擎复盘。', en: 'Finding candidate moves, checking before you move, using your clock, and reviewing games with the engine.' },
    lessons: [
      { zh: '将军、吃子、威胁：找候选着', en: 'Checks, captures, threats: finding candidates' }, { zh: '走棋前的安全检查', en: 'The blunder check' },
      { zh: '时间管理', en: 'Using your clock' }, { zh: '用引擎复盘', en: 'Reviewing with the engine' },
    ],
  },
]

export const openStages = curriculumStages.filter((stage) => stage.path)

/** Lessons the learner can actually open today (never the planned topics of coming-soon stages). */
export const totalCurriculumLessons = openStages.reduce((total, stage) => total + stage.lessons.length, 0)

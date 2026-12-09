// Chinese names, one-line descriptions and typical plans for the most common opening families in
// the lichess-org/chess-openings dataset. The key is the exact family string from the dataset:
// the part of the name before ':' (and before ',', e.g. "Queen's Indian Defense, with e3").
// ecoBook.test.ts asserts every key exists in the shipped book. Lines whose family is not listed
// here show the English name only.

export interface OpeningFamilyInfo {
  nameZh: string
  descZh: string
  descEn: string
  planZh: string
  planEn: string
}

type Shared = Omit<OpeningFamilyInfo, 'nameZh'>

const KINGS_GAMBIT: Shared = {
  descZh: '1.e4 e5 2.f4，白方第二步就用 f 兵换取快速出子和 f 线。',
  descEn: '1.e4 e5 2.f4: White offers the f-pawn on move two for fast development and the f-file.',
  planZh: '白方迅速出子、短易位，用 f 线和 c4 象攻击 f7；黑方要么守住多得的兵，要么及时还兵反击中心。',
  planEn: 'White develops fast, castles and aims the f-file and the c4 bishop at f7; Black either holds the extra pawn or returns it to hit back in the centre.',
}
const QUEENS_GAMBIT: Shared = {
  descZh: '1.d4 d5 2.c4，白方用 c 兵挑战黑方中心兵。',
  descEn: "1.d4 d5 2.c4: White offers the c-pawn to undermine Black's d5 pawn.",
  planZh: '白方争夺中心、在后翼施压；黑方要么稳守 d5（拒绝），要么吃兵后尽快 …c5 或 …e5 解放局面（接受）。',
  planEn: 'White fights for the centre and presses on the queenside; Black either holds d5 (declined) or takes and frees the game quickly with ...c5 or ...e5 (accepted).',
}
const BLACKMAR: Shared = {
  descZh: '1.d4 d5 2.e4，白方弃中心兵换取开放线和出子速度。',
  descEn: '1.d4 d5 2.e4: White gives a centre pawn for open lines and a lead in development.',
  planZh: '白方 f3 打开 f 线、短易位后集中攻王；黑方稳健出子，守住多兵进入中局即可。',
  planEn: 'White opens the f-file with f3 and attacks the king after castling; Black develops calmly and keeps the extra pawn.',
}
const BENKO: Shared = {
  descZh: '1.d4 Nf6 2.c4 c5 3.d5 b5，黑方在后翼弃兵（又称伏尔加弃兵）。',
  descEn: '1.d4 Nf6 2.c4 c5 3.d5 b5: Black gives a queenside pawn (also called the Volga Gambit).',
  planZh: '黑方用开放的 a、b 线和 g7 长斜线施加长期压力；白方要守住多兵并争取中心推进 e4-e5。',
  planEn: 'Black uses the open a- and b-files and the long g7 diagonal for lasting pressure; White holds the pawn and pushes in the centre.',
}
const LATVIAN: Shared = {
  descZh: '1.e4 e5 2.Nf3 f5，黑方的激进反弃兵。',
  descEn: '1.e4 e5 2.Nf3 f5: an aggressive black counter-gambit.',
  planZh: '黑方想打开 f 线快速反击；白方用 Nxe5 和 Qh5+ 等手段惩罚黑王的弱点。',
  planEn: "Black wants the open f-file at once; White punishes the weakened king with Nxe5 and checks such as Qh5+.",
}
const ENGLUND: Shared = {
  descZh: '1.d4 e5，黑方立刻弃兵，带陷阱但稳健性差。',
  descEn: '1.d4 e5: Black offers a pawn at once; tricky, but objectively dubious.',
  planZh: '黑方用 …Nc6、…Qe7 夺回 e5 兵并设陷阱；白方简单出子、守住多兵。',
  planEn: 'Black tries to win back e5 with ...Nc6 and ...Qe7 and set traps; White develops simply and keeps the pawn.',
}
const DANISH: Shared = {
  descZh: '1.e4 e5 2.d4 exd4 3.c3，白方连弃两兵换取两条斜线上的攻势。',
  descEn: '1.e4 e5 2.d4 exd4 3.c3: White offers up to two pawns for raking bishops and an attack.',
  planZh: '白方双象瞄准 f7 和 g7 快速进攻；黑方及时 …d5 还兵、完成出子即可化解。',
  planEn: 'White aims both bishops at f7 and g7; Black returns material with ...d5 and finishes development.',
}

const raw: Record<string, OpeningFamilyInfo> = {
  'Sicilian Defense': {
    nameZh: '西西里防御',
    descZh: '1.e4 c5，黑方用 c 兵不对称地争夺 d4，是对 1.e4 最流行的回应。',
    descEn: "1.e4 c5: Black fights for d4 asymmetrically; the most popular reply to 1.e4.",
    planZh: '白方常走 d4 换掉 c5 兵后王翼进攻；黑方利用半开放 c 线在后翼反击，双方异侧作战。',
    planEn: 'White usually opens with d4 and attacks on the kingside; Black counterattacks on the queenside along the half-open c-file.',
  },
  'Ruy Lopez': {
    nameZh: '西班牙开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.Bb5，白象间接攻击守 e5 的马，又称鲁伊·洛佩斯开局。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.Bb5: the bishop pressures the knight that guards e5.',
    planZh: '白方 c3、d4 建立强大中心，长期施压；黑方常以 …a6、…b5 驱象，维持 e5 支点。',
    planEn: 'White builds a big centre with c3 and d4 and keeps long-term pressure; Black chases the bishop with ...a6 and ...b5 and holds e5.',
  },
  'French Defense': {
    nameZh: '法兰西防御',
    descZh: '1.e4 e6 2.d4 d5，黑方先筑 e6 再挑战白方中心。',
    descEn: "1.e4 e6 2.d4 d5: Black prepares ...d5 to challenge White's centre.",
    planZh: '白方常推 e5 抢空间并在王翼进攻；黑方用 …c5、…f6 攻击白方兵链底部，难点是 c8 象。',
    planEn: "White often gains space with e5 and attacks the kingside; Black strikes the pawn chain with ...c5 and ...f6. The c8 bishop is Black's problem piece.",
  },
  "Queen's Gambit": { nameZh: '后翼弃兵', ...QUEENS_GAMBIT },
  "Queen's Gambit Declined": { nameZh: '后翼弃兵拒绝', ...QUEENS_GAMBIT },
  "Queen's Gambit Accepted": { nameZh: '后翼弃兵接受', ...QUEENS_GAMBIT },
  'Italian Game': {
    nameZh: '意大利开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.Bc4，白象直指黑方最弱的 f7 格。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.Bc4: the bishop aims at f7, the weakest square in Black\'s camp.',
    planZh: '白方 c3、d3 或 d4 稳步建中心，迅速易位；黑方对称出子，或以 …Nf6 走双马防御主动反击。',
    planEn: 'White builds the centre with c3 and d3 or d4 and castles; Black develops symmetrically or counterattacks with ...Nf6 (Two Knights).',
  },
  'English Opening': {
    nameZh: '英国式开局',
    descZh: '1.c4，白方从侧翼控制 d5，常形成灵活的位置型局面。',
    descEn: '1.c4: White controls d5 from the flank, often leading to flexible positional play.',
    planZh: '白方 g3、Bg2 加强长斜线，配合 Nc3 控制中心白格，再在后翼扩张。',
    planEn: 'White fianchettoes with g3 and Bg2, controls the light central squares with Nc3, then expands on the queenside.',
  },
  "King's Gambit": { nameZh: '王翼弃兵', ...KINGS_GAMBIT },
  "King's Gambit Accepted": { nameZh: '王翼弃兵接受', ...KINGS_GAMBIT },
  "King's Gambit Declined": { nameZh: '王翼弃兵拒绝', ...KINGS_GAMBIT },
  "King's Indian Defense": {
    nameZh: '古印度防御',
    descZh: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6，黑方先让白方占中心，再从侧面反击。',
    descEn: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6: Black allows a big centre, then strikes back.',
    planZh: '黑方以 …e5 或 …c5 冲击中心，中心封闭后常 …f5 王翼进攻；白方在后翼推进。',
    planEn: 'Black hits the centre with ...e5 or ...c5 and, once it closes, attacks the king with ...f5; White expands on the queenside.',
  },
  'Caro-Kann Defense': {
    nameZh: '卡罗-康恩防御',
    descZh: '1.e4 c6 2.d4 d5，黑方先用 c 兵支撑 d5，结构稳固。',
    descEn: '1.e4 c6 2.d4 d5: Black supports ...d5 with the c-pawn for a solid structure.',
    planZh: '黑方先把白格象走到兵链外（…Bf5 或 …Bg4），再 …e6 完成出子；白方利用空间优势慢慢施压。',
    planEn: 'Black develops the light-squared bishop outside the pawn chain (...Bf5 or ...Bg4) before ...e6; White uses extra space to press.',
  },
  'Nimzo-Indian Defense': {
    nameZh: '尼姆佐维奇-印度防御',
    descZh: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4，黑象牵制 c3 马，阻止白方 e4。',
    descEn: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4: the bishop pins the c3 knight to stop e4.',
    planZh: '黑方常以象换马，让白方叠兵，再用 …c5、…d6 封锁白方双象；白方利用双象打开局面。',
    planEn: "Black often gives bishop for knight to double White's pawns, then blocks with ...c5 and ...d6; White opens lines for the bishop pair.",
  },
  "Queen's Pawn Game": {
    nameZh: '后兵开局',
    descZh: '以 1.d4 开始、未进入具体体系的各种走法总称。',
    descEn: 'A catch-all for 1.d4 openings that do not reach a named system.',
    planZh: '白方占据中心、稳步出子，常转入伦敦、科勒或托雷体系的思路。',
    planEn: 'White occupies the centre and develops steadily, often with London-, Colle- or Torre-style setups.',
  },
  'Semi-Slav Defense': {
    nameZh: '半斯拉夫防御',
    descZh: '后翼弃兵中黑方同时走 …c6 和 …e6，结构坚固又富含反击。',
    descEn: "Black meets the Queen's Gambit with both ...c6 and ...e6: solid but full of counterplay.",
    planZh: '黑方伺机 …dxc4 后 …b5 守兵，或 …e5、…c5 解放；白方争取 e4 突破。',
    planEn: 'Black may take on c4 and hold it with ...b5, or free the game with ...e5 or ...c5; White aims for the e4 break.',
  },
  'Dutch Defense': {
    nameZh: '荷兰防御',
    descZh: '1.d4 f5，黑方用 f 兵控制 e4，准备王翼进攻。',
    descEn: '1.d4 f5: Black controls e4 with the f-pawn and eyes the kingside.',
    planZh: '黑方以石墙阵或列宁格勒体系巩固 e4，再在王翼发动攻势；白方 g3 出象并争取 e4 突破。',
    planEn: 'Black clamps e4 (Stonewall or Leningrad setups) and attacks on the kingside; White fianchettoes and plays for e4.',
  },
  'Benoni Defense': {
    nameZh: '别诺尼防御',
    descZh: '1.d4 Nf6 2.c4 c5 3.d5 e6，黑方让白方兵挺进，形成不对称结构。',
    descEn: '1.d4 Nf6 2.c4 c5 3.d5 e6: Black lets the d-pawn advance for an unbalanced structure.',
    planZh: '黑方 g6 出象，用 …b5 在后翼多兵推进；白方利用中心空间推进 e4-e5。',
    planEn: 'Black fianchettoes and pushes the queenside majority with ...b5; White uses central space to push e4-e5.',
  },
  'Grünfeld Defense': {
    nameZh: '格林菲尔德防御',
    descZh: '1.d4 Nf6 2.c4 g6 3.Nc3 d5，黑方邀请白方建立大中心再攻击它。',
    descEn: '1.d4 Nf6 2.c4 g6 3.Nc3 d5: Black invites a big white centre in order to attack it.',
    planZh: '黑方用 g7 长斜线象、…c5 和 …Nc6 围攻 d4；白方要守住中心并利用空间。',
    planEn: 'Black attacks d4 with the g7 bishop, ...c5 and ...Nc6; White must hold the centre and use the space.',
  },
  "Queen's Indian Defense": {
    nameZh: '新印度防御',
    descZh: '1.d4 Nf6 2.c4 e6 3.Nf3 b6，黑方用 b7 象控制 e4。',
    descEn: '1.d4 Nf6 2.c4 e6 3.Nf3 b6: Black controls e4 with a fianchettoed bishop.',
    planZh: '黑方稳健出子、控制中心白格，伺机 …c5 或 …d5；白方 g3 出象对抗长斜线。',
    planEn: 'Black develops solidly, controls the light central squares and later plays ...c5 or ...d5; White fianchettoes to contest the diagonal.',
  },
  'Alekhine Defense': {
    nameZh: '阿廖欣防御',
    descZh: '1.e4 Nf6，黑马引诱白方兵冲前，再攻击过度延伸的中心。',
    descEn: "1.e4 Nf6: the knight lures White's pawns forward to attack an overextended centre.",
    planZh: '黑方让马退守后用 …d6、…g6 等手段打击白方 e5、d4；白方要证明空间优势。',
    planEn: "Black hits e5 and d4 with ...d6 and ...g6 after the knight retreats; White must prove the space is worth it.",
  },
  'Scotch Game': {
    nameZh: '苏格兰开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.d4，白方立即打开中心。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.d4: White opens the centre at once.',
    planZh: '白方换掉 e5 兵后获得自由出子；黑方以 …Nf6 或 …Bc5 快速反击 e4 和 d4 马。',
    planEn: 'White gets free development after exchanging on d4; Black counters quickly with ...Nf6 or ...Bc5.',
  },
  'Indian Defense': {
    nameZh: '印度防御',
    descZh: '1.d4 Nf6 起步、尚未定型的各种走法，许多印度体系由此分出。',
    descEn: '1.d4 Nf6 lines that have not yet settled into a named Indian system.',
    planZh: '黑方用马控制 e4，再根据白方部署选择古印度、新印度或尼姆佐维奇结构。',
    planEn: "Black controls e4 with the knight and picks a King's Indian, Queen's Indian or Nimzo-type setup depending on White.",
  },
  'Slav Defense': {
    nameZh: '斯拉夫防御',
    descZh: '1.d4 d5 2.c4 c6，黑方用 c 兵支撑 d5，同时保留 c8 象的出路。',
    descEn: '1.d4 d5 2.c4 c6: Black holds d5 with the c-pawn and keeps the c8 bishop free.',
    planZh: '黑方先把象走到 f5 或 g4，再 …e6 完成出子；白方利用中心与后翼空间施压。',
    planEn: 'Black develops the bishop to f5 or g4 before ...e6; White presses with central and queenside space.',
  },
  "Petrov's Defense": {
    nameZh: '俄罗斯防御',
    descZh: '1.e4 e5 2.Nf3 Nf6，黑方以对称反击回应，又称彼得罗夫防御。',
    descEn: "1.e4 e5 2.Nf3 Nf6: Black counterattacks symmetrically; known as the Russian Game.",
    planZh: '黑方追求稳固均势，注意不要机械模仿白方；白方争取微小的出子与空间优势。',
    planEn: 'Black aims for a solid balance without blindly copying White; White looks for a small lead in development or space.',
  },
  'Four Knights Game': {
    nameZh: '四马开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6，双方各出两马，局面对称。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6: both sides develop both knights symmetrically.',
    planZh: '白方常以 Bb5 或 d4 打破对称；黑方稳步出子，伺机 …d5 解放中心。',
    planEn: 'White breaks the symmetry with Bb5 or d4; Black develops and looks for ...d5.',
  },
  'Zukertort Opening': {
    nameZh: '祖克托特开局',
    descZh: '1.Nf3，白方先出马保持灵活，可转入多种体系。',
    descEn: '1.Nf3: White develops a knight first and keeps every option open.',
    planZh: '白方根据黑方回应选择 c4、d4 或 g3 体系，常转入英国式、列蒂或后兵开局。',
    planEn: "White chooses c4, d4 or g3 depending on Black's reply, often transposing to English, Réti or Queen's Pawn lines.",
  },
  'Scandinavian Defense': {
    nameZh: '斯堪的纳维亚防御',
    descZh: '1.e4 d5，黑方立刻挑战 e4 兵，又称中心反击。',
    descEn: '1.e4 d5: Black challenges e4 immediately (also called the Centre Counter).',
    planZh: '黑方吃回兵后后退到 a5 或 d6，再迅速出子、构筑 c6-e6 结构；白方用 Nc3 赚取出子速度。',
    planEn: 'Black recaptures, retreats the queen to a5 or d6 and builds a c6–e6 structure; White gains tempi with Nc3.',
  },
  'Philidor Defense': {
    nameZh: '菲利多尔防御',
    descZh: '1.e4 e5 2.Nf3 d6，黑方用兵而非马保护 e5。',
    descEn: '1.e4 e5 2.Nf3 d6: Black guards e5 with a pawn instead of a knight.',
    planZh: '黑方构筑坚固但略被动的阵型，后续 …Nbd7、…Be7 再伺机反击；白方利用空间和更快出子施压。',
    planEn: 'Black sets up solidly but passively with ...Nbd7 and ...Be7; White uses space and faster development.',
  },
  'Réti Opening': {
    nameZh: '列蒂开局',
    descZh: '1.Nf3 d5 2.c4，白方从侧翼控制中心，现代超现代派开局。',
    descEn: '1.Nf3 d5 2.c4: White controls the centre from the flanks, a hypermodern classic.',
    planZh: '白方 g3、Bg2 双翼出象，用 c4、b4 等侧翼兵削弱黑方中心。',
    planEn: "White fianchettoes and uses flank pawns such as c4 and b4 to undermine Black's centre.",
  },
  'Nimzowitsch Defense': {
    nameZh: '尼姆佐维奇防御',
    descZh: '1.e4 Nc6，黑方先出马给 e4 施压，较少见。',
    descEn: '1.e4 Nc6: Black develops the knight first and pressures e4; an offbeat choice.',
    planZh: '黑方配合 …d5 或 …e5 进入中心；白方占据中心、稳步出子。',
    planEn: 'Black follows up with ...d5 or ...e5; White takes the centre and develops.',
  },
  'Vienna Game': {
    nameZh: '维也纳开局',
    descZh: '1.e4 e5 2.Nc3，白方先出后翼马，为 f4 做准备。',
    descEn: '1.e4 e5 2.Nc3: White develops the queen\'s knight first, often preparing f4.',
    planZh: '白方伺机 f4 打开 f 线，或 Bc4 瞄准 f7；黑方以 …Nf6、…d5 争夺中心。',
    planEn: 'White prepares f4 or Bc4 against f7; Black fights for the centre with ...Nf6 and ...d5.',
  },
  'Vienna Gambit': {
    nameZh: '维也纳弃兵',
    descZh: '维也纳开局中白方走 f4 弃兵，局面尖锐。',
    descEn: 'The Vienna Game with f4: White offers a pawn for a sharp attack.',
    planZh: '白方打开 f 线快速进攻；黑方以 …d5 反击中心最为可靠。',
    planEn: 'White opens the f-file for an attack; Black does best to hit back with ...d5.',
  },
  "Bishop's Opening": {
    nameZh: '象开局',
    descZh: '1.e4 e5 2.Bc4，白象直接瞄准 f7，保留 f 兵的灵活性。',
    descEn: '1.e4 e5 2.Bc4: the bishop aims at f7 while the f-pawn stays flexible.',
    planZh: '白方常转入意大利或维也纳结构，也可走 f4 进攻；黑方 …Nf6 反击 e4。',
    planEn: 'White often transposes to Italian or Vienna structures or plays f4; Black counters with ...Nf6.',
  },
  'Modern Defense': {
    nameZh: '现代防御',
    descZh: '1.e4 g6，黑方先在长斜线出象，暂不占中心。',
    descEn: '1.e4 g6: Black fianchettoes first and leaves the centre to White for now.',
    planZh: '黑方用 g7 象和 …d6、…c5 等手段从侧面打击白方中心；白方建立大中心并伺机进攻。',
    planEn: "Black strikes White's centre with the g7 bishop, ...d6 and ...c5; White builds a big centre and attacks.",
  },
  "King's Pawn Game": {
    nameZh: '王兵开局',
    descZh: '以 1.e4 开始、未进入具体体系的各种走法总称。',
    descEn: 'A catch-all for 1.e4 lines that do not reach a named system.',
    planZh: '双方遵循开局原则：占中心、出子、易位。',
    planEn: 'Both sides follow the basics: take the centre, develop, castle.',
  },
  'Van Geet Opening': {
    nameZh: '范吉特开局',
    descZh: '1.Nc3，白方先出后翼马，较少见。',
    descEn: "1.Nc3: White develops the queen's knight first; an offbeat choice.",
    planZh: '白方常配合 e4 或 d4 转入常规结构。',
    planEn: 'White usually follows with e4 or d4 and transposes to normal structures.',
  },
  'Catalan Opening': {
    nameZh: '卡塔兰开局',
    descZh: '1.d4 Nf6 2.c4 e6 3.g3，白方用 g2 象瞄准黑方后翼。',
    descEn: "1.d4 Nf6 2.c4 e6 3.g3: White's g2 bishop eyes Black's queenside.",
    planZh: '白方用长斜线象和后翼压力取得长期优势，必要时弃 c4 兵；黑方要解决 c8 象并稳住后翼。',
    planEn: 'White gets lasting queenside pressure from the long-diagonal bishop, sometimes giving up c4; Black must free the c8 bishop.',
  },
  'Pirc Defense': {
    nameZh: '皮尔茨防御',
    descZh: '1.e4 d6 2.d4 Nf6 3.Nc3 g6，黑方先出子再反击中心。',
    descEn: '1.e4 d6 2.d4 Nf6 3.Nc3 g6: Black develops first and strikes the centre later.',
    planZh: '黑方 g7 出象、易位后用 …e5 或 …c5 反击；白方可选择 f4 的奥地利进攻等积极方案。',
    planEn: 'Black fianchettoes, castles and counters with ...e5 or ...c5; White can choose aggressive plans like the Austrian Attack with f4.',
  },
  'Bird Opening': {
    nameZh: '伯德开局',
    descZh: '1.f4，白方用 f 兵控制 e5，相当于先手的荷兰防御。',
    descEn: '1.f4: White controls e5 with the f-pawn, a Dutch Defence with an extra tempo.',
    planZh: '白方 Nf3、e3、b3 或 g3 出子，控制 e5 后在王翼进攻。',
    planEn: 'White develops with Nf3, e3 and b3 or g3, clamps e5 and attacks on the kingside.',
  },
  'Tarrasch Defense': {
    nameZh: '塔拉什防御',
    descZh: '后翼弃兵中黑方 …e6 后走 …c5，接受孤兵换取活跃子力。',
    descEn: "Black meets the Queen's Gambit with ...e6 and ...c5, accepting an isolated pawn for active pieces.",
    planZh: '黑方用孤兵支撑的中心和自由子力主动出击；白方 g3 出象并围攻 d5 孤兵。',
    planEn: 'Black plays actively around the isolated d-pawn; White fianchettoes and besieges d5.',
  },
  'Polish Opening': {
    nameZh: '波兰开局',
    descZh: '1.b4，白方先挺 b 兵，又称猩猩开局。',
    descEn: '1.b4: White pushes the b-pawn first (also called the Sokolsky or Orangutan).',
    planZh: '白方 Bb2 控制长斜线，配合 b5 在后翼扩张；黑方可用 …e5 直接攻击 b4。',
    planEn: 'White plays Bb2 on the long diagonal and expands with b5; Black can hit b4 at once with ...e5.',
  },
  'Neo-Grünfeld Defense': {
    nameZh: '新格林菲尔德防御',
    descZh: '白方先 g3 出象时黑方走 …d5 的格林菲尔德型结构。',
    descEn: 'A Grünfeld-style setup with ...d5 against an early white fianchetto.',
    planZh: '黑方用 g7 象和 …c5 打击中心；白方利用 g2 象对后翼施压。',
    planEn: "Black hits the centre with the g7 bishop and ...c5; White uses the g2 bishop against Black's queenside.",
  },
  'Blackmar-Diemer Gambit': { nameZh: '布莱克马-迪默弃兵', ...BLACKMAR },
  'Blackmar-Diemer Gambit Accepted': { nameZh: '布莱克马-迪默弃兵接受', ...BLACKMAR },
  'Blackmar-Diemer Gambit Declined': { nameZh: '布莱克马-迪默弃兵拒绝', ...BLACKMAR },
  'Bogo-Indian Defense': {
    nameZh: '波哥-印度防御',
    descZh: '1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+，黑象将军后简化出子。',
    descEn: '1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+: the bishop check eases Black\'s development.',
    planZh: '黑方常以 …Qe7 或换象求稳，再 …d6、…e5 争夺中心；白方保持空间优势。',
    planEn: 'Black stays solid with ...Qe7 or a bishop trade, then fights for the centre with ...d6 and ...e5; White keeps more space.',
  },
  "King's Indian Attack": {
    nameZh: '古印度进攻',
    descZh: '白方用古印度防御的阵型下先手：Nf3、g3、Bg2、O-O、d3、e4。',
    descEn: "White plays a King's Indian setup with an extra tempo: Nf3, g3, Bg2, O-O, d3, e4.",
    planZh: '白方推 e5 抢空间后在王翼进攻（Nf1-h2-g4、h4 等）；黑方在后翼推进反击。',
    planEn: 'White gains space with e5 and attacks the kingside; Black counterattacks on the queenside.',
  },
  'Hungarian Opening': {
    nameZh: '匈牙利开局',
    descZh: '1.g3，白方先准备在长斜线出象。',
    descEn: '1.g3: White prepares to fianchetto the king\'s bishop.',
    planZh: '白方 Bg2 控制中心白格，再根据黑方选择 c4、d4 或 e4。',
    planEn: 'White plays Bg2 and chooses c4, d4 or e4 depending on Black.',
  },
  'Grob Opening': {
    nameZh: '格罗布开局',
    descZh: '1.g4，非常规的冒险开局，削弱了白方王翼。',
    descEn: "1.g4: an offbeat, risky opening that weakens White's kingside.",
    planZh: '白方 Bg2 攻击 b7 并设陷阱；黑方用 …d5、…e5 占中心即可获得好局面。',
    planEn: 'White aims Bg2 at b7 and sets traps; Black takes the centre with ...d5 and ...e5.',
  },
  'Nimzo-Larsen Attack': {
    nameZh: '尼姆佐-拉尔森进攻',
    descZh: '1.b3，白方先准备 Bb2 控制长斜线。',
    descEn: '1.b3: White prepares Bb2 on the long diagonal.',
    planZh: '白方用 b2 象压制 e5，配合 e3、f4 或 c4 灵活展开。',
    planEn: 'White uses the b2 bishop against e5 and continues flexibly with e3, f4 or c4.',
  },
  'Center Game': {
    nameZh: '中心开局',
    descZh: '1.e4 e5 2.d4 exd4 3.Qxd4，白后过早出动。',
    descEn: '1.e4 e5 2.d4 exd4 3.Qxd4: White brings the queen out early.',
    planZh: '白方常长易位后在王翼进攻；黑方用 …Nc6 赶后赚取先手。',
    planEn: 'White often castles long and attacks; Black gains time by hitting the queen with ...Nc6.',
  },
  'Latvian Gambit': { nameZh: '拉脱维亚弃兵', ...LATVIAN },
  'Latvian Gambit Accepted': { nameZh: '拉脱维亚弃兵接受', ...LATVIAN },
  'Ponziani Opening': {
    nameZh: '蓬齐亚尼开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.c3，白方准备 d4 建立大中心。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.c3: White prepares d4 for a big centre.',
    planZh: '白方 d4 建中心；黑方以 …Nf6 或 …d5 立即反击 e4 最为有效。',
    planEn: 'White plays d4; Black does best to counter at once with ...Nf6 or ...d5.',
  },
  'Old Indian Defense': {
    nameZh: '老印度防御',
    descZh: '1.d4 Nf6 2.c4 d6，黑方用 …d6、…e5 构筑稳固结构，象不出长斜线。',
    descEn: '1.d4 Nf6 2.c4 d6: Black builds a solid ...d6/...e5 setup without the fianchetto.',
    planZh: '黑方 …Nbd7、…e5、…Be7 稳守，再伺机反击；白方利用空间优势推进。',
    planEn: 'Black sets up with ...Nbd7, ...e5 and ...Be7 and waits for counterplay; White uses the extra space.',
  },
  'Trompowsky Attack': {
    nameZh: '特罗姆波夫斯基进攻',
    descZh: '1.d4 Nf6 2.Bg5，白象立刻威胁换马破坏黑方兵形。',
    descEn: "1.d4 Nf6 2.Bg5: the bishop threatens to take the knight and damage Black's pawns.",
    planZh: '白方以象换马换取结构优势或快速 e4；黑方用 …Ne4 或 …e6 避开叠兵。',
    planEn: 'White trades bishop for knight for structure or a quick e4; Black sidesteps with ...Ne4 or ...e6.',
  },
  'Benko Gambit': { nameZh: '本科弃兵', ...BENKO },
  'Benko Gambit Accepted': { nameZh: '本科弃兵接受', ...BENKO },
  'Benko Gambit Declined': { nameZh: '本科弃兵拒绝', ...BENKO },
  'Englund Gambit': { nameZh: '英格伦弃兵', ...ENGLUND },
  'Englund Gambit Declined': { nameZh: '英格伦弃兵拒绝', ...ENGLUND },
  'Owen Defense': {
    nameZh: '欧文防御',
    descZh: '1.e4 b6，黑方先在后翼出象瞄准 e4。',
    descEn: '1.e4 b6: Black fianchettoes on the queenside to target e4.',
    planZh: '黑方用 b7 象和 …e6、…c5 打击白方中心；白方占中心并迅速出子。',
    planEn: "Black hits White's centre with the b7 bishop, ...e6 and ...c5; White takes the centre and develops.",
  },
  'London System': {
    nameZh: '伦敦体系',
    descZh: 'd4、Bf4、e3、Nf3、c3 的固定阵型，几乎可对付任何回应。',
    descEn: 'A fixed d4/Bf4/e3/Nf3/c3 setup that works against almost anything.',
    planZh: '白方先出 f4 象再筑金字塔兵形，常以 Ne5 和王翼兵推进进攻；黑方用 …c5 打击 d4。',
    planEn: 'White develops the bishop to f4 before e3, builds a pawn pyramid and attacks with Ne5 and kingside pawns; Black counters with ...c5.',
  },
  'Torre Attack': {
    nameZh: '托雷进攻',
    descZh: '1.d4 Nf6 2.Nf3 e6 3.Bg5，白象牵制 f6 马。',
    descEn: '1.d4 Nf6 2.Nf3 e6 3.Bg5: the bishop pins the f6 knight.',
    planZh: '白方 e3、Nbd2、c3 稳固出子，伺机 e4 突破；黑方用 …c5、…h6 反击。',
    planEn: 'White develops with e3, Nbd2 and c3 and aims for e4; Black counters with ...c5 and ...h6.',
  },
  'Three Knights Opening': {
    nameZh: '三马开局',
    descZh: '1.e4 e5 2.Nf3 Nc6 3.Nc3，黑方暂不出第二个马。',
    descEn: '1.e4 e5 2.Nf3 Nc6 3.Nc3 without ...Nf6.',
    planZh: '常转入四马开局；黑方也可用 …g6 或 …Bb4 走出差异。',
    planEn: 'Often transposes to the Four Knights; Black can deviate with ...g6 or ...Bb4.',
  },
  'Danish Gambit': { nameZh: '丹麦弃兵', ...DANISH },
  'Danish Gambit Accepted': { nameZh: '丹麦弃兵接受', ...DANISH },
  'Danish Gambit Declined': { nameZh: '丹麦弃兵拒绝', ...DANISH },
  'Colle System': {
    nameZh: '科勒体系',
    descZh: 'd4、Nf3、e3、Bd3 的稳健阵型，目标是 e4 突破。',
    descEn: 'A solid d4/Nf3/e3/Bd3 setup aiming for the e4 break.',
    planZh: '白方 Nbd2、O-O 后推 e4 打开中心，用 d3 象瞄准黑王；黑方提前 …c5 或 …b6 反制。',
    planEn: "White plays Nbd2, castles and breaks with e4, aiming the d3 bishop at Black's king; Black reacts with ...c5 or ...b6.",
  },
  'Elephant Gambit': {
    nameZh: '大象弃兵',
    descZh: '1.e4 e5 2.Nf3 d5，黑方立刻反击中心，风险较大。',
    descEn: '1.e4 e5 2.Nf3 d5: Black strikes the centre at once; risky.',
    planZh: '黑方希望快速出子换取兵；白方 exd5 后稳健出子即可保持优势。',
    planEn: 'Black hopes for quick development for the pawn; White takes on d5 and develops calmly.',
  },
}

export const OPENING_FAMILIES: Readonly<Record<string, OpeningFamilyInfo>> = raw

/** Family string as used for lookups: the name before ':' and before ','. */
export function familyOf(name: string): string {
  return name.split(':')[0].split(',')[0].trim()
}

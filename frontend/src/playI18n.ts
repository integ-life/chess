import type { Locale } from './i18n'
import { resumeMessages, type ResumeMessages } from './play/resumeI18n'

export interface PlayMessages {
  game: string; history: string; newGame: string; vsComputer: string; twoPlayers: string
  difficulty: string; playAs: string; white: string; black: string
  start: string; matching: string; onlineMatch: string; initialTime: string; increment: string
  minutes: string; seconds: string; createRoom: string; join: string; roomCodePlaceholder: string
  matchmakingHint: string; turn: string; toMove: string; engineThinking: string
  undo: string; saveGame: string; moves: string; noMoves: string
  /** game end (design §8.2): stalemate is a draw; unknown end reason; agreed draw */
  stalemateDraw: string; gameOver: string; drawAgreed: string
}

/** Checkmate moment, result card, named mates and the opening chip (design §8.2). */
export interface EndMessages {
  checkmate: string; checkmateWin: string; checkmateLoss: string; checkmateNeutral: string
  stalemateWhy: string
  resignWin: string; resignLoss: string; resignNeutral: string
  timeoutWin: string; timeoutLoss: string; timeoutNeutral: string
  sideWins: string; afterMove: string; reviewGame: string; resign: string
  patternSee: string; patternReplay: string; legendCheck: string; legendGuard: string; legendOwn: string
  openingOutOfBook: string; openingExitMark: string; openingExitHint: string; openingPlan: string
  openingChipAria: string; openingLeftBy: string
}

/** Fill `{name}` placeholders. */
export function fillMessage(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

const endMessages: Record<Locale, EndMessages> = {
  'zh-CN': { checkmate:'将死',checkmateWin:'将死！你赢了',checkmateLoss:'被将死了',checkmateNeutral:'将死 · {winner}胜',stalemateWhy:'{side}没有被将军，但无子可走',resignWin:'对手认输，你赢了',resignLoss:'你认输了',resignNeutral:'{loser}认输',timeoutWin:'对手超时，你赢了',timeoutLoss:'你超时了',timeoutNeutral:'{loser}超时',sideWins:'{side}胜',afterMove:'{move} 之后',reviewGame:'复盘这一局',resign:'认输',patternSee:'看这个杀法 ›',patternReplay:'重播',legendCheck:'将军线',legendGuard:'被控制的逃跑格',legendOwn:'被自己的子堵住',openingOutOfBook:'{name} · 第 {n} 回合脱谱',openingExitMark:'脱谱',openingExitHint:'这一步脱谱。谱上常见的是：{moves}',openingPlan:'双方的打算',openingChipAria:'开局：{name}',openingLeftBy:'{side}第 {n} 回合脱谱' },
  en: { checkmate:'Checkmate',checkmateWin:'Checkmate. You win.',checkmateLoss:'Checkmate.',checkmateNeutral:'Checkmate. {winner} wins.',stalemateWhy:'{side} is not in check and has no legal move',resignWin:'Your opponent resigned. You win.',resignLoss:'You resigned',resignNeutral:'{loser} resigned',timeoutWin:'Your opponent\'s flag fell. You win.',timeoutLoss:'You ran out of time',timeoutNeutral:'{loser}\'s flag fell',sideWins:'{side} wins',afterMove:'after {move}',reviewGame:'Review the game',resign:'Resign',patternSee:'see the pattern ›',patternReplay:'Replay',legendCheck:'Checking line',legendGuard:'Covered escape square',legendOwn:'Blocked by its own piece',openingOutOfBook:'{name} · out of book at move {n}',openingExitMark:'out of book',openingExitHint:'This move leaves book. Book moves here: {moves}',openingPlan:'Plans',openingChipAria:'Opening: {name}',openingLeftBy:'{side} left book on move {n}' },
  es: { checkmate:'Jaque mate',checkmateWin:'Jaque mate. ¡Ganas!',checkmateLoss:'Jaque mate.',checkmateNeutral:'Jaque mate. {winner} ganan.',stalemateWhy:'{side}: sin jaque y sin jugadas legales',resignWin:'Tu rival abandonó. ¡Ganas!',resignLoss:'Abandonaste',resignNeutral:'{loser} abandonan',timeoutWin:'A tu rival se le cayó la bandera. ¡Ganas!',timeoutLoss:'Se te acabó el tiempo',timeoutNeutral:'A {loser} se les cayó la bandera',sideWins:'{side} ganan',afterMove:'tras {move}',reviewGame:'Revisar la partida',resign:'Abandonar',patternSee:'ver el patrón ›',patternReplay:'Repetir',legendCheck:'Línea de jaque',legendGuard:'Casilla de escape controlada',legendOwn:'Bloqueada por una pieza propia',openingOutOfBook:'{name} · fuera de libro en la jugada {n}',openingExitMark:'fuera de libro',openingExitHint:'Esta jugada sale del libro. Jugadas de libro aquí: {moves}',openingPlan:'Planes',openingChipAria:'Apertura: {name}',openingLeftBy:'{side} salen del libro en la jugada {n}' },
  fr: { checkmate:'Échec et mat',checkmateWin:'Échec et mat. Vous gagnez.',checkmateLoss:'Échec et mat.',checkmateNeutral:'Échec et mat. Les {winner} gagnent.',stalemateWhy:'Les {side} ne sont pas en échec et n’ont aucun coup légal',resignWin:'Votre adversaire abandonne. Vous gagnez.',resignLoss:'Vous avez abandonné',resignNeutral:'Les {loser} abandonnent',timeoutWin:'Le drapeau de votre adversaire est tombé. Vous gagnez.',timeoutLoss:'Vous avez dépassé le temps',timeoutNeutral:'Le drapeau des {loser} est tombé',sideWins:'Les {side} gagnent',afterMove:'après {move}',reviewGame:'Revoir la partie',resign:'Abandonner',patternSee:'voir le motif ›',patternReplay:'Rejouer',legendCheck:'Ligne d’échec',legendGuard:'Case de fuite contrôlée',legendOwn:'Bloquée par sa propre pièce',openingOutOfBook:'{name} · hors théorie au coup {n}',openingExitMark:'hors théorie',openingExitHint:'Ce coup sort de la théorie. Coups de théorie ici : {moves}',openingPlan:'Plans',openingChipAria:'Ouverture : {name}',openingLeftBy:'Les {side} sortent de la théorie au coup {n}' },
  de: { checkmate:'Schachmatt',checkmateWin:'Schachmatt. Du gewinnst.',checkmateLoss:'Schachmatt.',checkmateNeutral:'Schachmatt. {winner} gewinnt.',stalemateWhy:'{side} steht nicht im Schach und hat keinen legalen Zug',resignWin:'Dein Gegner hat aufgegeben. Du gewinnst.',resignLoss:'Du hast aufgegeben',resignNeutral:'{loser} hat aufgegeben',timeoutWin:'Beim Gegner ist das Fähnchen gefallen. Du gewinnst.',timeoutLoss:'Deine Zeit ist abgelaufen',timeoutNeutral:'Bei {loser} ist das Fähnchen gefallen',sideWins:'{side} gewinnt',afterMove:'nach {move}',reviewGame:'Partie nachspielen',resign:'Aufgeben',patternSee:'Mattbild ansehen ›',patternReplay:'Nochmal',legendCheck:'Schachlinie',legendGuard:'Gedecktes Fluchtfeld',legendOwn:'Von eigener Figur blockiert',openingOutOfBook:'{name} · Theorie verlassen in Zug {n}',openingExitMark:'Theorie verlassen',openingExitHint:'Dieser Zug verlässt die Theorie. Theoriezüge hier: {moves}',openingPlan:'Pläne',openingChipAria:'Eröffnung: {name}',openingLeftBy:'{side} verlässt die Theorie in Zug {n}' },
  id: { checkmate:'Skakmat',checkmateWin:'Skakmat. Anda menang.',checkmateLoss:'Skakmat.',checkmateNeutral:'Skakmat. {winner} menang.',stalemateWhy:'{side} tidak sedang di-skak dan tidak punya langkah sah',resignWin:'Lawan menyerah. Anda menang.',resignLoss:'Anda menyerah',resignNeutral:'{loser} menyerah',timeoutWin:'Waktu lawan habis. Anda menang.',timeoutLoss:'Waktu Anda habis',timeoutNeutral:'Waktu {loser} habis',sideWins:'{side} menang',afterMove:'setelah {move}',reviewGame:'Ulas partai ini',resign:'Menyerah',patternSee:'lihat polanya ›',patternReplay:'Putar ulang',legendCheck:'Garis skak',legendGuard:'Petak pelarian yang dikuasai',legendOwn:'Terhalang bidak sendiri',openingOutOfBook:'{name} · keluar teori di langkah {n}',openingExitMark:'keluar teori',openingExitHint:'Langkah ini keluar dari teori. Langkah teori di sini: {moves}',openingPlan:'Rencana',openingChipAria:'Pembukaan: {name}',openingLeftBy:'{side} keluar teori di langkah {n}' },
  ja: { checkmate:'チェックメイト',checkmateWin:'チェックメイト！あなたの勝ちです',checkmateLoss:'チェックメイトされました',checkmateNeutral:'チェックメイト・{winner}の勝ち',stalemateWhy:'{side}はチェックされていませんが、指せる手がありません',resignWin:'相手が投了しました。あなたの勝ちです',resignLoss:'投了しました',resignNeutral:'{loser}が投了',timeoutWin:'相手の時間切れ。あなたの勝ちです',timeoutLoss:'時間切れです',timeoutNeutral:'{loser}の時間切れ',sideWins:'{side}の勝ち',afterMove:'{move} の後',reviewGame:'この対局を振り返る',resign:'投了',patternSee:'メイトの形を見る ›',patternReplay:'もう一度',legendCheck:'チェックの線',legendGuard:'押さえられた逃げ場',legendOwn:'自分の駒でふさがれたマス',openingOutOfBook:'{name}・{n}手目で定跡を外れる',openingExitMark:'定跡外',openingExitHint:'この手で定跡を外れました。定跡手：{moves}',openingPlan:'両者の狙い',openingChipAria:'オープニング：{name}',openingLeftBy:'{side}が{n}手目で定跡を外れました' },
  ko: { checkmate:'체크메이트',checkmateWin:'체크메이트! 승리했어요',checkmateLoss:'체크메이트당했어요',checkmateNeutral:'체크메이트 · {winner} 승',stalemateWhy:'{side}은(는) 체크가 아니지만 둘 수 있는 수가 없어요',resignWin:'상대가 기권했어요. 승리했어요',resignLoss:'기권했어요',resignNeutral:'{loser} 기권',timeoutWin:'상대의 시간이 끝났어요. 승리했어요',timeoutLoss:'시간이 끝났어요',timeoutNeutral:'{loser} 시간 초과',sideWins:'{side} 승',afterMove:'{move} 이후',reviewGame:'이 대국 복기하기',resign:'기권',patternSee:'메이트 형태 보기 ›',patternReplay:'다시 보기',legendCheck:'체크 라인',legendGuard:'막힌 도주 칸',legendOwn:'자기 기물에 막힘',openingOutOfBook:'{name} · {n}수째 정석 이탈',openingExitMark:'정석 이탈',openingExitHint:'이 수에서 정석을 벗어났어요. 정석 수: {moves}',openingPlan:'양측의 계획',openingChipAria:'오프닝: {name}',openingLeftBy:'{side}이(가) {n}수째에 정석을 벗어남' },
}

const baseMessages: Record<Locale, PlayMessages> = {
  'zh-CN': { game:'对局',history:'历史',newGame:'新对局',vsComputer:'人机对战',twoPlayers:'双人对战',difficulty:'难度',playAs:'执子',white:'白方',black:'黑方',start:'开始',matching:'匹配中...',onlineMatch:'在线匹配',initialTime:'基础时间',increment:'每步加秒',minutes:'分钟',seconds:'秒',createRoom:'创建好友房',join:'加入',roomCodePlaceholder:'输入房间码',matchmakingHint:'在线匹配优先等待真人；约 8 秒未匹配到时自动进入人机局。',turn:'轮到',toMove:'走',engineThinking:'引擎思考中…',undo:'悔棋',saveGame:'保存棋谱',moves:'着法',noMoves:'尚无着法',stalemateDraw:'逼和，平局',gameOver:'对局结束',drawAgreed:'双方同意和棋' },
  en: { game:'Game',history:'History',newGame:'New game',vsComputer:'Vs computer',twoPlayers:'Two players',difficulty:'Difficulty',playAs:'Play as',white:'White',black:'Black',start:'Start',matching:'Matching...',onlineMatch:'Online match',initialTime:'Initial time',increment:'Increment',minutes:'minutes',seconds:'seconds',createRoom:'Create friend room',join:'Join',roomCodePlaceholder:'Enter room code',matchmakingHint:'We look for a human opponent first, then start a computer game after about 8 seconds.',turn:'Turn:',toMove:'to move',engineThinking:'Engine thinking…',undo:'Undo',saveGame:'Save game',moves:'Moves',noMoves:'No moves yet',stalemateDraw:'Stalemate. Draw.',gameOver:'Game over',drawAgreed:'Draw agreed' },
  es: { game:'Partida',history:'Historial',newGame:'Nueva partida',vsComputer:'Contra el ordenador',twoPlayers:'Dos jugadores',difficulty:'Dificultad',playAs:'Jugar con',white:'Blancas',black:'Negras',start:'Comenzar',matching:'Buscando...',onlineMatch:'Partida en línea',initialTime:'Tiempo inicial',increment:'Incremento',minutes:'minutos',seconds:'segundos',createRoom:'Crear sala',join:'Unirse',roomCodePlaceholder:'Código de sala',matchmakingHint:'Primero buscamos un rival humano; después de unos 8 segundos comienza una partida contra el ordenador.',turn:'Turno:',toMove:'juegan',engineThinking:'El motor está pensando…',undo:'Deshacer',saveGame:'Guardar partida',moves:'Movimientos',noMoves:'Aún no hay movimientos',stalemateDraw:'Rey ahogado. Tablas.',gameOver:'Partida terminada',drawAgreed:'Tablas de mutuo acuerdo' },
  fr: { game:'Partie',history:'Historique',newGame:'Nouvelle partie',vsComputer:'Contre l’ordinateur',twoPlayers:'Deux joueurs',difficulty:'Difficulté',playAs:'Jouer avec',white:'Blancs',black:'Noirs',start:'Commencer',matching:'Recherche...',onlineMatch:'Partie en ligne',initialTime:'Temps initial',increment:'Incrément',minutes:'minutes',seconds:'secondes',createRoom:'Créer une salle',join:'Rejoindre',roomCodePlaceholder:'Code de la salle',matchmakingHint:'Nous cherchons d’abord un adversaire humain, puis lançons une partie contre l’ordinateur après environ 8 secondes.',turn:'Tour :',toMove:'jouent',engineThinking:'Le moteur réfléchit…',undo:'Annuler',saveGame:'Enregistrer',moves:'Coups',noMoves:'Aucun coup',stalemateDraw:'Pat. Partie nulle.',gameOver:'Partie terminée',drawAgreed:'Nulle par accord mutuel' },
  de: { game:'Partie',history:'Verlauf',newGame:'Neue Partie',vsComputer:'Gegen Computer',twoPlayers:'Zwei Spieler',difficulty:'Stärke',playAs:'Spielen als',white:'Weiß',black:'Schwarz',start:'Starten',matching:'Suche...',onlineMatch:'Online-Partie',initialTime:'Grundzeit',increment:'Inkrement',minutes:'Minuten',seconds:'Sekunden',createRoom:'Freundesraum erstellen',join:'Beitreten',roomCodePlaceholder:'Raumcode eingeben',matchmakingHint:'Zuerst suchen wir einen Menschen; nach etwa 8 Sekunden startet eine Computerpartie.',turn:'Am Zug:',toMove:'',engineThinking:'Engine rechnet…',undo:'Zurücknehmen',saveGame:'Partie speichern',moves:'Züge',noMoves:'Noch keine Züge',stalemateDraw:'Patt. Remis.',gameOver:'Partie beendet',drawAgreed:'Remis vereinbart' },
  id: { game:'Partai',history:'Riwayat',newGame:'Partai baru',vsComputer:'Lawan komputer',twoPlayers:'Dua pemain',difficulty:'Kesulitan',playAs:'Bermain sebagai',white:'Putih',black:'Hitam',start:'Mulai',matching:'Mencari...',onlineMatch:'Partai online',initialTime:'Waktu awal',increment:'Tambahan waktu',minutes:'menit',seconds:'detik',createRoom:'Buat ruang teman',join:'Gabung',roomCodePlaceholder:'Masukkan kode ruang',matchmakingHint:'Kami mencari lawan manusia terlebih dahulu, lalu memulai partai komputer setelah sekitar 8 detik.',turn:'Giliran:',toMove:'melangkah',engineThinking:'Mesin sedang berpikir…',undo:'Batalkan langkah',saveGame:'Simpan partai',moves:'Langkah',noMoves:'Belum ada langkah',stalemateDraw:'Pat. Remis.',gameOver:'Permainan selesai',drawAgreed:'Remis disepakati' },
  ja: { game:'対局',history:'履歴',newGame:'新規対局',vsComputer:'コンピューター対戦',twoPlayers:'2人対戦',difficulty:'強さ',playAs:'持ち駒',white:'白',black:'黒',start:'開始',matching:'マッチング中…',onlineMatch:'オンライン対局',initialTime:'持ち時間',increment:'加算時間',minutes:'分',seconds:'秒',createRoom:'友達用ルームを作成',join:'参加',roomCodePlaceholder:'ルームコードを入力',matchmakingHint:'まず対人マッチを探し、約8秒で見つからない場合はコンピューター対戦を開始します。',turn:'手番：',toMove:'',engineThinking:'エンジン思考中…',undo:'待った',saveGame:'棋譜を保存',moves:'指し手',noMoves:'まだ指し手がありません',stalemateDraw:'ステイルメイト。引き分けです。',gameOver:'対局終了',drawAgreed:'合意による引き分け' },
  ko: { game:'대국',history:'기록',newGame:'새 대국',vsComputer:'컴퓨터 대전',twoPlayers:'2인 대전',difficulty:'난이도',playAs:'진영',white:'백',black:'흑',start:'시작',matching:'매칭 중…',onlineMatch:'온라인 대국',initialTime:'기본 시간',increment:'초읽기 추가',minutes:'분',seconds:'초',createRoom:'친구 방 만들기',join:'참가',roomCodePlaceholder:'방 코드 입력',matchmakingHint:'먼저 사람 상대를 찾고, 약 8초 후에는 컴퓨터 대국을 시작합니다.',turn:'차례:',toMove:'',engineThinking:'엔진 계산 중…',undo:'무르기',saveGame:'기보 저장',moves:'수순',noMoves:'아직 수가 없습니다',stalemateDraw:'스테일메이트. 무승부예요.',gameOver:'대국 종료',drawAgreed:'합의 무승부' },
}

/** Play page chrome: setup, online waiting, save sheet, history list, notifications (audit 2026-12-09, batch A1). */
export interface PageMessages {
  offlineBotNote: string; onlineNeedsConnection: string; playOnline: string; timeControl: string
  startHint: string; hideSetup: string
  waitingRoom: string; connecting: string; waitingMatch: string; roomCode: string; copyInvite: string
  inviteCopied: string; cancel: string; canceling: string; onlineError: string
  engineLabel: string; engineError: string
  branchSaving: string; branchError: string; branchNodeMissing: string
  autoSaved: string; resignConfirm: string; keepPlaying: string
  matchReadyTitle: string; matchReadyBody: string; opponent: string
  opponentResignedTitle: string; opponentResignedBody: string
  historyTitle: string; mine: string; publicScope: string; refresh: string; searchPublic: string
  searchPlaceholder: string; categoryLabel: string; allCategories: string
  catOpening: string; catMiddlegame: string; catEndgame: string; catTactics: string; catFeatured: string
  catTournament: string; catCommunity: string
  loadFailed: string; loading: string; noHistoryMine: string; noHistoryPublic: string; untitled: string
  moveCount: string; moveCountOne: string; unfinished: string; reviewAnalyze: string; source: string
  player: string; computer: string; computerLevel: string; offlineBot: string
  titleGame: string; titleVsComputer: string; titleContinued: string
  renameShare: string; titleLabel: string; makePublic: string; publicHint: string; save: string; saved: string
}

const pageMessages: Record<Locale, PageMessages> = {
  'zh-CN': {
    offlineBotNote: '当前离线：将与内置的简单电脑对弈。', onlineNeedsConnection: '在线对局需要联网。', playOnline: '在线对局', timeControl: '用时（仅在线对局）',
    startHint: '点“开始”，或直接走第一步。', hideSetup: '收起',
    waitingRoom: '好友房已创建，等待好友加入…', connecting: '正在连接在线对局…', waitingMatch: '正在匹配真人，匹配不到会自动进入人机局…', roomCode: '房间码：{code}', copyInvite: '复制邀请链接',
    inviteCopied: '已复制邀请链接', cancel: '取消', canceling: '取消中…', onlineError: '在线对局错误：{error}',
    engineLabel: '引擎：{name}', engineError: '引擎错误：{error}',
    branchSaving: '新增走法会保存为推演分支', branchError: '分支保存失败：{error}', branchNodeMissing: '原推演节点不存在，无法保存新分支',
    autoSaved: '已自动保存', resignConfirm: '确定认输并结束这局吗？', keepPlaying: '继续下',
    matchReadyTitle: '国际象棋对局已匹配成功', matchReadyBody: '{opponent} 已就位，可以开始对战了。', opponent: '对手',
    opponentResignedTitle: '对手已认输', opponentResignedBody: '这局在线对局已经结束，你获胜了。',
    historyTitle: '对战历史', mine: '我的', publicScope: '公共', refresh: '刷新', searchPublic: '搜索公共对局',
    searchPlaceholder: '搜索棋手、赛事、开局…', categoryLabel: '分类', allCategories: '全部分类',
    catOpening: '开局', catMiddlegame: '中局', catEndgame: '残局', catTactics: '战术题', catFeatured: '精选', catTournament: '赛事实战', catCommunity: '社区对局',
    loadFailed: '加载失败：{error}', loading: '加载中…', noHistoryMine: '还没有对战历史。下完或保存一局后会出现在这里。', noHistoryPublic: '还没有公共对局。', untitled: '未命名对局',
    moveCount: '{n} 回合', moveCountOne: '1 回合', unfinished: '未完', reviewAnalyze: '回顾 / 分析', source: '来源',
    player: '玩家', computer: '电脑', computerLevel: '电脑 {n} 级', offlineBot: '离线电脑（简单）',
    titleGame: '对局 · {date}', titleVsComputer: '对阵{opponent} · {date}', titleContinued: '推演续战 · {date}',
    renameShare: '改名 / 公开', titleLabel: '标题', makePublic: '公开到公共列表', publicHint: '公开后所有人都能看到。默认不公开，只保存在你的历史里。', save: '保存', saved: '已保存',
  },
  en: {
    offlineBotNote: 'You are offline: you will play the built-in easy bot.', onlineNeedsConnection: 'Online play needs a connection.', playOnline: 'Play online', timeControl: 'Clock (online games only)',
    startHint: 'Press Start, or just make the first move.', hideSetup: 'Hide',
    waitingRoom: 'Friend room created. Waiting for your friend to join…', connecting: 'Connecting to the online game…', waitingMatch: 'Looking for a human opponent. If nobody joins, a computer game starts…', roomCode: 'Room code: {code}', copyInvite: 'Copy invite link',
    inviteCopied: 'Invite link copied', cancel: 'Cancel', canceling: 'Cancelling…', onlineError: 'Online game error: {error}',
    engineLabel: 'Engine: {name}', engineError: 'Engine error: {error}',
    branchSaving: 'New moves are saved as a branch of the analysis', branchError: 'Could not save the branch: {error}', branchNodeMissing: 'The analysis position no longer exists, so the branch cannot be saved',
    autoSaved: 'Saved automatically', resignConfirm: 'Resign and end this game?', keepPlaying: 'Keep playing',
    matchReadyTitle: 'Chess game found', matchReadyBody: '{opponent} is ready. Your game can start.', opponent: 'Opponent',
    opponentResignedTitle: 'Your opponent resigned', opponentResignedBody: 'The online game is over. You won.',
    historyTitle: 'Game history', mine: 'Mine', publicScope: 'Public', refresh: 'Refresh', searchPublic: 'Search public games',
    searchPlaceholder: 'Search players, events, openings…', categoryLabel: 'Category', allCategories: 'All categories',
    catOpening: 'Opening', catMiddlegame: 'Middlegame', catEndgame: 'Endgame', catTactics: 'Tactics', catFeatured: 'Featured', catTournament: 'Tournament games', catCommunity: 'Community games',
    loadFailed: 'Could not load: {error}', loading: 'Loading…', noHistoryMine: 'No games yet. Games you play or save appear here.', noHistoryPublic: 'No public games yet.', untitled: 'Untitled game',
    moveCount: '{n} moves', moveCountOne: '1 move', unfinished: 'Unfinished', reviewAnalyze: 'Review / analyse', source: 'Source',
    player: 'Player', computer: 'Computer', computerLevel: 'Stockfish level {n}', offlineBot: 'Offline bot (easy)',
    titleGame: 'Game · {date}', titleVsComputer: 'vs {opponent} · {date}', titleContinued: 'From analysis · {date}',
    renameShare: 'Rename / share', titleLabel: 'Title', makePublic: 'Share in the public list', publicHint: 'Anyone can see public games. Off by default: the game stays in your own history.', save: 'Save', saved: 'Saved',
  },
  es: {
    offlineBotNote: 'Sin conexión: jugarás contra el bot sencillo integrado.', onlineNeedsConnection: 'Jugar en línea requiere conexión.', playOnline: 'Jugar en línea', timeControl: 'Reloj (solo partidas en línea)',
    startHint: 'Pulsa Comenzar o haz directamente la primera jugada.', hideSetup: 'Ocultar',
    waitingRoom: 'Sala creada. Esperando a que entre tu amigo…', connecting: 'Conectando con la partida en línea…', waitingMatch: 'Buscando un rival humano. Si no aparece nadie, empieza una partida contra el ordenador…', roomCode: 'Código de sala: {code}', copyInvite: 'Copiar enlace de invitación',
    inviteCopied: 'Enlace copiado', cancel: 'Cancelar', canceling: 'Cancelando…', onlineError: 'Error de la partida en línea: {error}',
    engineLabel: 'Motor: {name}', engineError: 'Error del motor: {error}',
    branchSaving: 'Las jugadas nuevas se guardan como una rama del análisis', branchError: 'No se pudo guardar la rama: {error}', branchNodeMissing: 'La posición del análisis ya no existe; no se puede guardar la rama',
    autoSaved: 'Guardada automáticamente', resignConfirm: '¿Abandonar y terminar esta partida?', keepPlaying: 'Seguir jugando',
    matchReadyTitle: 'Partida de ajedrez encontrada', matchReadyBody: '{opponent} está listo. Ya puedes jugar.', opponent: 'Rival',
    opponentResignedTitle: 'Tu rival abandonó', opponentResignedBody: 'La partida en línea ha terminado. Has ganado.',
    historyTitle: 'Historial de partidas', mine: 'Mías', publicScope: 'Públicas', refresh: 'Actualizar', searchPublic: 'Buscar partidas públicas',
    searchPlaceholder: 'Buscar jugadores, torneos, aperturas…', categoryLabel: 'Categoría', allCategories: 'Todas las categorías',
    catOpening: 'Apertura', catMiddlegame: 'Medio juego', catEndgame: 'Final', catTactics: 'Táctica', catFeatured: 'Destacadas', catTournament: 'Partidas de torneo', catCommunity: 'Partidas de la comunidad',
    loadFailed: 'No se pudo cargar: {error}', loading: 'Cargando…', noHistoryMine: 'Aún no hay partidas. Las que juegues o guardes aparecerán aquí.', noHistoryPublic: 'Aún no hay partidas públicas.', untitled: 'Partida sin título',
    moveCount: '{n} jugadas', moveCountOne: '1 jugada', unfinished: 'Sin terminar', reviewAnalyze: 'Revisar / analizar', source: 'Fuente',
    player: 'Jugador', computer: 'Ordenador', computerLevel: 'Stockfish nivel {n}', offlineBot: 'Bot sin conexión (fácil)',
    titleGame: 'Partida · {date}', titleVsComputer: 'contra {opponent} · {date}', titleContinued: 'Desde el análisis · {date}',
    renameShare: 'Renombrar / compartir', titleLabel: 'Título', makePublic: 'Compartir en la lista pública', publicHint: 'Cualquiera puede ver las partidas públicas. Desactivado por defecto: la partida queda solo en tu historial.', save: 'Guardar', saved: 'Guardada',
  },
  fr: {
    offlineBotNote: 'Hors ligne : vous jouerez contre le petit moteur intégré.', onlineNeedsConnection: 'Le jeu en ligne nécessite une connexion.', playOnline: 'Jouer en ligne', timeControl: 'Pendule (parties en ligne uniquement)',
    startHint: 'Appuyez sur Commencer, ou jouez directement le premier coup.', hideSetup: 'Masquer',
    waitingRoom: 'Salle créée. En attente de votre ami…', connecting: 'Connexion à la partie en ligne…', waitingMatch: 'Recherche d’un adversaire humain. Sinon, une partie contre l’ordinateur commence…', roomCode: 'Code de la salle : {code}', copyInvite: 'Copier le lien d’invitation',
    inviteCopied: 'Lien d’invitation copié', cancel: 'Annuler', canceling: 'Annulation…', onlineError: 'Erreur de la partie en ligne : {error}',
    engineLabel: 'Moteur : {name}', engineError: 'Erreur du moteur : {error}',
    branchSaving: 'Les nouveaux coups sont enregistrés comme une branche de l’analyse', branchError: 'Impossible d’enregistrer la branche : {error}', branchNodeMissing: 'La position de l’analyse n’existe plus : impossible d’enregistrer la branche',
    autoSaved: 'Enregistrée automatiquement', resignConfirm: 'Abandonner et terminer cette partie ?', keepPlaying: 'Continuer',
    matchReadyTitle: 'Partie d’échecs trouvée', matchReadyBody: '{opponent} est prêt. La partie peut commencer.', opponent: 'Adversaire',
    opponentResignedTitle: 'Votre adversaire a abandonné', opponentResignedBody: 'La partie en ligne est terminée. Vous avez gagné.',
    historyTitle: 'Historique des parties', mine: 'Les miennes', publicScope: 'Publiques', refresh: 'Actualiser', searchPublic: 'Rechercher des parties publiques',
    searchPlaceholder: 'Joueurs, tournois, ouvertures…', categoryLabel: 'Catégorie', allCategories: 'Toutes les catégories',
    catOpening: 'Ouverture', catMiddlegame: 'Milieu de partie', catEndgame: 'Finale', catTactics: 'Tactique', catFeatured: 'Sélection', catTournament: 'Parties de tournoi', catCommunity: 'Parties de la communauté',
    loadFailed: 'Chargement impossible : {error}', loading: 'Chargement…', noHistoryMine: 'Aucune partie pour l’instant. Vos parties jouées ou enregistrées apparaîtront ici.', noHistoryPublic: 'Aucune partie publique pour l’instant.', untitled: 'Partie sans titre',
    moveCount: '{n} coups', moveCountOne: '1 coup', unfinished: 'Non terminée', reviewAnalyze: 'Revoir / analyser', source: 'Source',
    player: 'Joueur', computer: 'Ordinateur', computerLevel: 'Stockfish niveau {n}', offlineBot: 'Moteur hors ligne (facile)',
    titleGame: 'Partie · {date}', titleVsComputer: 'contre {opponent} · {date}', titleContinued: 'Depuis l’analyse · {date}',
    renameShare: 'Renommer / partager', titleLabel: 'Titre', makePublic: 'Partager dans la liste publique', publicHint: 'Tout le monde peut voir les parties publiques. Désactivé par défaut : la partie reste dans votre historique.', save: 'Enregistrer', saved: 'Enregistrée',
  },
  de: {
    offlineBotNote: 'Du bist offline: Du spielst gegen den eingebauten leichten Bot.', onlineNeedsConnection: 'Online spielen braucht eine Verbindung.', playOnline: 'Online spielen', timeControl: 'Uhr (nur Online-Partien)',
    startHint: 'Tippe auf Starten oder mach einfach den ersten Zug.', hideSetup: 'Ausblenden',
    waitingRoom: 'Raum erstellt. Warte auf deinen Freund…', connecting: 'Verbinde mit der Online-Partie…', waitingMatch: 'Suche einen menschlichen Gegner. Findet sich keiner, startet eine Computerpartie…', roomCode: 'Raumcode: {code}', copyInvite: 'Einladungslink kopieren',
    inviteCopied: 'Einladungslink kopiert', cancel: 'Abbrechen', canceling: 'Breche ab…', onlineError: 'Fehler in der Online-Partie: {error}',
    engineLabel: 'Engine: {name}', engineError: 'Engine-Fehler: {error}',
    branchSaving: 'Neue Züge werden als Variante der Analyse gespeichert', branchError: 'Variante konnte nicht gespeichert werden: {error}', branchNodeMissing: 'Die Stellung der Analyse gibt es nicht mehr, die Variante kann nicht gespeichert werden',
    autoSaved: 'Automatisch gespeichert', resignConfirm: 'Aufgeben und diese Partie beenden?', keepPlaying: 'Weiterspielen',
    matchReadyTitle: 'Schachpartie gefunden', matchReadyBody: '{opponent} ist bereit. Die Partie kann beginnen.', opponent: 'Gegner',
    opponentResignedTitle: 'Dein Gegner hat aufgegeben', opponentResignedBody: 'Die Online-Partie ist vorbei. Du hast gewonnen.',
    historyTitle: 'Partieverlauf', mine: 'Meine', publicScope: 'Öffentlich', refresh: 'Aktualisieren', searchPublic: 'Öffentliche Partien durchsuchen',
    searchPlaceholder: 'Spieler, Turniere, Eröffnungen…', categoryLabel: 'Kategorie', allCategories: 'Alle Kategorien',
    catOpening: 'Eröffnung', catMiddlegame: 'Mittelspiel', catEndgame: 'Endspiel', catTactics: 'Taktik', catFeatured: 'Empfohlen', catTournament: 'Turnierpartien', catCommunity: 'Community-Partien',
    loadFailed: 'Laden fehlgeschlagen: {error}', loading: 'Lädt…', noHistoryMine: 'Noch keine Partien. Gespielte oder gespeicherte Partien erscheinen hier.', noHistoryPublic: 'Noch keine öffentlichen Partien.', untitled: 'Partie ohne Titel',
    moveCount: '{n} Züge', moveCountOne: '1 Zug', unfinished: 'Nicht beendet', reviewAnalyze: 'Nachspielen / analysieren', source: 'Quelle',
    player: 'Spieler', computer: 'Computer', computerLevel: 'Stockfish Stufe {n}', offlineBot: 'Offline-Bot (leicht)',
    titleGame: 'Partie · {date}', titleVsComputer: 'gegen {opponent} · {date}', titleContinued: 'Aus der Analyse · {date}',
    renameShare: 'Umbenennen / teilen', titleLabel: 'Titel', makePublic: 'In der öffentlichen Liste teilen', publicHint: 'Öffentliche Partien sieht jeder. Standardmäßig aus: Die Partie bleibt nur in deinem Verlauf.', save: 'Speichern', saved: 'Gespeichert',
  },
  id: {
    offlineBotNote: 'Anda sedang offline: Anda akan melawan bot mudah bawaan.', onlineNeedsConnection: 'Bermain online memerlukan koneksi.', playOnline: 'Main online', timeControl: 'Jam (hanya partai online)',
    startHint: 'Tekan Mulai, atau langsung jalankan langkah pertama.', hideSetup: 'Sembunyikan',
    waitingRoom: 'Ruang teman dibuat. Menunggu teman Anda bergabung…', connecting: 'Menghubungkan ke partai online…', waitingMatch: 'Mencari lawan manusia. Jika tidak ada, partai melawan komputer dimulai…', roomCode: 'Kode ruang: {code}', copyInvite: 'Salin tautan undangan',
    inviteCopied: 'Tautan undangan disalin', cancel: 'Batal', canceling: 'Membatalkan…', onlineError: 'Kesalahan partai online: {error}',
    engineLabel: 'Mesin: {name}', engineError: 'Kesalahan mesin: {error}',
    branchSaving: 'Langkah baru disimpan sebagai cabang analisis', branchError: 'Gagal menyimpan cabang: {error}', branchNodeMissing: 'Posisi analisis sudah tidak ada, jadi cabang tidak dapat disimpan',
    autoSaved: 'Tersimpan otomatis', resignConfirm: 'Menyerah dan akhiri partai ini?', keepPlaying: 'Lanjut bermain',
    matchReadyTitle: 'Partai catur ditemukan', matchReadyBody: '{opponent} sudah siap. Partai bisa dimulai.', opponent: 'Lawan',
    opponentResignedTitle: 'Lawan Anda menyerah', opponentResignedBody: 'Partai online sudah selesai. Anda menang.',
    historyTitle: 'Riwayat partai', mine: 'Milik saya', publicScope: 'Publik', refresh: 'Muat ulang', searchPublic: 'Cari partai publik',
    searchPlaceholder: 'Cari pemain, turnamen, pembukaan…', categoryLabel: 'Kategori', allCategories: 'Semua kategori',
    catOpening: 'Pembukaan', catMiddlegame: 'Permainan tengah', catEndgame: 'Akhir permainan', catTactics: 'Taktik', catFeatured: 'Pilihan', catTournament: 'Partai turnamen', catCommunity: 'Partai komunitas',
    loadFailed: 'Gagal memuat: {error}', loading: 'Memuat…', noHistoryMine: 'Belum ada partai. Partai yang Anda mainkan atau simpan akan muncul di sini.', noHistoryPublic: 'Belum ada partai publik.', untitled: 'Partai tanpa judul',
    moveCount: '{n} langkah', moveCountOne: '1 langkah', unfinished: 'Belum selesai', reviewAnalyze: 'Ulas / analisis', source: 'Sumber',
    player: 'Pemain', computer: 'Komputer', computerLevel: 'Stockfish level {n}', offlineBot: 'Bot offline (mudah)',
    titleGame: 'Partai · {date}', titleVsComputer: 'lawan {opponent} · {date}', titleContinued: 'Dari analisis · {date}',
    renameShare: 'Ganti nama / bagikan', titleLabel: 'Judul', makePublic: 'Bagikan di daftar publik', publicHint: 'Semua orang bisa melihat partai publik. Mati secara bawaan: partai hanya ada di riwayat Anda.', save: 'Simpan', saved: 'Tersimpan',
  },
  ja: {
    offlineBotNote: 'オフラインです。内蔵のやさしいボットと対局します。', onlineNeedsConnection: 'オンライン対局には接続が必要です。', playOnline: 'オンライン対局', timeControl: '持ち時間（オンライン対局のみ）',
    startHint: '「開始」を押すか、そのまま最初の手を指してください。', hideSetup: '閉じる',
    waitingRoom: 'ルームを作成しました。友達の参加を待っています…', connecting: 'オンライン対局に接続中…', waitingMatch: '対人相手を探しています。見つからない場合はコンピューター対戦が始まります…', roomCode: 'ルームコード：{code}', copyInvite: '招待リンクをコピー',
    inviteCopied: '招待リンクをコピーしました', cancel: 'キャンセル', canceling: 'キャンセル中…', onlineError: 'オンライン対局のエラー：{error}',
    engineLabel: 'エンジン：{name}', engineError: 'エンジンのエラー：{error}',
    branchSaving: '新しい手は検討の分岐として保存されます', branchError: '分岐を保存できませんでした：{error}', branchNodeMissing: '検討の局面が見つからないため、分岐を保存できません',
    autoSaved: '自動保存済み', resignConfirm: '投了してこの対局を終えますか？', keepPlaying: '対局を続ける',
    matchReadyTitle: 'チェスの対局が成立しました', matchReadyBody: '{opponent}の準備ができました。対局を始められます。', opponent: '相手',
    opponentResignedTitle: '相手が投了しました', opponentResignedBody: 'オンライン対局は終了しました。あなたの勝ちです。',
    historyTitle: '対局履歴', mine: '自分', publicScope: '公開', refresh: '更新', searchPublic: '公開対局を検索',
    searchPlaceholder: 'プレイヤー、大会、オープニングを検索…', categoryLabel: '分類', allCategories: 'すべての分類',
    catOpening: 'オープニング', catMiddlegame: 'ミドルゲーム', catEndgame: 'エンドゲーム', catTactics: 'タクティクス', catFeatured: 'おすすめ', catTournament: '大会の対局', catCommunity: 'コミュニティの対局',
    loadFailed: '読み込めませんでした：{error}', loading: '読み込み中…', noHistoryMine: 'まだ対局がありません。指した対局や保存した対局がここに表示されます。', noHistoryPublic: 'まだ公開対局がありません。', untitled: '無題の対局',
    moveCount: '{n}手', moveCountOne: '1手', unfinished: '未終了', reviewAnalyze: '振り返り / 検討', source: '出典',
    player: 'プレイヤー', computer: 'コンピューター', computerLevel: 'Stockfish レベル{n}', offlineBot: 'オフラインボット（やさしい）',
    titleGame: '対局・{date}', titleVsComputer: '{opponent}戦・{date}', titleContinued: '検討から続けた対局・{date}',
    renameShare: '名前変更 / 公開', titleLabel: 'タイトル', makePublic: '公開リストで共有', publicHint: '公開対局は誰でも見られます。既定はオフで、自分の履歴にだけ保存されます。', save: '保存', saved: '保存しました',
  },
  ko: {
    offlineBotNote: '오프라인 상태예요. 내장된 쉬운 봇과 둡니다.', onlineNeedsConnection: '온라인 대국은 인터넷 연결이 필요해요.', playOnline: '온라인 대국', timeControl: '시간 (온라인 대국만)',
    startHint: '시작을 누르거나 바로 첫 수를 두세요.', hideSetup: '접기',
    waitingRoom: '친구 방을 만들었어요. 친구가 들어오기를 기다리는 중…', connecting: '온라인 대국에 연결하는 중…', waitingMatch: '사람 상대를 찾는 중이에요. 없으면 컴퓨터 대국이 시작돼요…', roomCode: '방 코드: {code}', copyInvite: '초대 링크 복사',
    inviteCopied: '초대 링크를 복사했어요', cancel: '취소', canceling: '취소하는 중…', onlineError: '온라인 대국 오류: {error}',
    engineLabel: '엔진: {name}', engineError: '엔진 오류: {error}',
    branchSaving: '새 수는 분석의 변화로 저장돼요', branchError: '변화를 저장하지 못했어요: {error}', branchNodeMissing: '분석 국면이 없어져서 변화를 저장할 수 없어요',
    autoSaved: '자동 저장됨', resignConfirm: '기권하고 이 대국을 끝낼까요?', keepPlaying: '계속 두기',
    matchReadyTitle: '체스 대국이 잡혔어요', matchReadyBody: '{opponent} 준비 완료. 대국을 시작할 수 있어요.', opponent: '상대',
    opponentResignedTitle: '상대가 기권했어요', opponentResignedBody: '온라인 대국이 끝났어요. 승리했어요.',
    historyTitle: '대국 기록', mine: '내 대국', publicScope: '공개', refresh: '새로고침', searchPublic: '공개 대국 검색',
    searchPlaceholder: '선수, 대회, 오프닝 검색…', categoryLabel: '분류', allCategories: '전체 분류',
    catOpening: '오프닝', catMiddlegame: '미들게임', catEndgame: '엔드게임', catTactics: '전술', catFeatured: '추천', catTournament: '대회 대국', catCommunity: '커뮤니티 대국',
    loadFailed: '불러오지 못했어요: {error}', loading: '불러오는 중…', noHistoryMine: '아직 대국이 없어요. 두거나 저장한 대국이 여기에 나와요.', noHistoryPublic: '아직 공개 대국이 없어요.', untitled: '제목 없는 대국',
    moveCount: '{n}수', moveCountOne: '1수', unfinished: '미완료', reviewAnalyze: '복기 / 분석', source: '출처',
    player: '플레이어', computer: '컴퓨터', computerLevel: 'Stockfish 레벨 {n}', offlineBot: '오프라인 봇 (쉬움)',
    titleGame: '대국 · {date}', titleVsComputer: '{opponent} 상대 · {date}', titleContinued: '분석에서 이어 둔 대국 · {date}',
    renameShare: '이름 변경 / 공개', titleLabel: '제목', makePublic: '공개 목록에 공유', publicHint: '공개 대국은 누구나 볼 수 있어요. 기본값은 꺼짐이라 내 기록에만 저장돼요.', save: '저장', saved: '저장됨',
  },
}

/** Automatic draws (batch B): headline + one-line reason for the result card. */
export interface DrawMessages {
  drawThreefold: string; drawThreefoldWhy: string
  drawFiftyMove: string; drawFiftyMoveWhy: string
  drawInsufficient: string; drawInsufficientWhy: string
}

const drawMessages: Record<Locale, DrawMessages> = {
  'zh-CN': { drawThreefold: '三次重复局面，和棋', drawThreefoldWhy: '同一局面第三次出现', drawFiftyMove: '五十回合规则，和棋', drawFiftyMoveWhy: '双方各走五十步，没有吃子也没有动兵', drawInsufficient: '子力不足，和棋', drawInsufficientWhy: '双方剩下的子都不够将死对方' },
  en: { drawThreefold: 'Draw by threefold repetition', drawThreefoldWhy: 'The same position came up a third time', drawFiftyMove: 'Draw by the fifty-move rule', drawFiftyMoveWhy: 'Fifty moves by each side without a capture or a pawn move', drawInsufficient: 'Draw: insufficient material', drawInsufficientWhy: 'Neither side has enough pieces left to checkmate' },
  es: { drawThreefold: 'Tablas por triple repetición', drawThreefoldWhy: 'La misma posición se repitió por tercera vez', drawFiftyMove: 'Tablas por la regla de los cincuenta movimientos', drawFiftyMoveWhy: 'Cincuenta jugadas de cada bando sin capturas ni movimientos de peón', drawInsufficient: 'Tablas por material insuficiente', drawInsufficientWhy: 'Ningún bando tiene material suficiente para dar mate' },
  fr: { drawThreefold: 'Nulle par triple répétition', drawThreefoldWhy: 'La même position est apparue une troisième fois', drawFiftyMove: 'Nulle par la règle des cinquante coups', drawFiftyMoveWhy: 'Cinquante coups de chaque camp sans prise ni coup de pion', drawInsufficient: 'Nulle par manque de matériel', drawInsufficientWhy: 'Aucun camp n’a assez de matériel pour mater' },
  de: { drawThreefold: 'Remis durch dreifache Stellungswiederholung', drawThreefoldWhy: 'Dieselbe Stellung ist zum dritten Mal entstanden', drawFiftyMove: 'Remis durch die 50-Züge-Regel', drawFiftyMoveWhy: '50 Züge pro Seite ohne Schlagen oder Bauernzug', drawInsufficient: 'Remis: ungenügendes Material', drawInsufficientWhy: 'Keine Seite hat genug Material, um mattzusetzen' },
  id: { drawThreefold: 'Remis karena pengulangan tiga kali', drawThreefoldWhy: 'Posisi yang sama muncul untuk ketiga kalinya', drawFiftyMove: 'Remis karena aturan lima puluh langkah', drawFiftyMoveWhy: 'Lima puluh langkah tiap pihak tanpa memakan atau langkah pion', drawInsufficient: 'Remis: materi tidak cukup', drawInsufficientWhy: 'Tidak ada pihak yang punya cukup bidak untuk skakmat' },
  ja: { drawThreefold: '同一局面3回で引き分け', drawThreefoldWhy: '同じ局面が3回目に現れました', drawFiftyMove: '50手ルールで引き分け', drawFiftyMoveWhy: '双方50手の間、駒取りもポーンの移動もありませんでした', drawInsufficient: '戦力不足で引き分け', drawInsufficientWhy: 'どちらにもチェックメイトできるだけの駒が残っていません' },
  ko: { drawThreefold: '3회 동형 반복으로 무승부', drawThreefoldWhy: '같은 국면이 세 번째로 나왔어요', drawFiftyMove: '50수 규칙으로 무승부', drawFiftyMoveWhy: '양측 50수 동안 잡기도 폰 이동도 없었어요', drawInsufficient: '기물 부족으로 무승부', drawInsufficientWhy: '어느 쪽도 체크메이트할 기물이 남아 있지 않아요' },
}

/** Online draw offers and aborted games (batch B). */
export interface OfferMessages {
  offerDraw: string; drawOfferSent: string; drawOfferIncoming: string; acceptDraw: string; declineDraw: string
  drawDeclined: string; gameAborted: string; gameAbortedWhy: string
}

const offerMessages: Record<Locale, OfferMessages> = {
  'zh-CN': { offerDraw: '提和', drawOfferSent: '已提和，等待对手回应', drawOfferIncoming: '对手提议和棋', acceptDraw: '同意和棋', declineDraw: '拒绝', drawDeclined: '对手拒绝了和棋。走一步之后可以再提和。', gameAborted: '对局已取消', gameAbortedWhy: '白方两分钟内没有走第一步，这局不计入记录' },
  en: { offerDraw: 'Offer draw', drawOfferSent: 'Draw offered. Waiting for your opponent.', drawOfferIncoming: 'Your opponent offers a draw', acceptDraw: 'Accept draw', declineDraw: 'Decline', drawDeclined: 'Draw declined. You can offer again after your next move.', gameAborted: 'Game aborted', gameAbortedWhy: 'White did not move within two minutes, so the game was not recorded' },
  es: { offerDraw: 'Ofrecer tablas', drawOfferSent: 'Tablas ofrecidas. Esperando a tu rival.', drawOfferIncoming: 'Tu rival ofrece tablas', acceptDraw: 'Aceptar tablas', declineDraw: 'Rechazar', drawDeclined: 'Tablas rechazadas. Puedes volver a ofrecerlas tras tu próxima jugada.', gameAborted: 'Partida anulada', gameAbortedWhy: 'Las blancas no movieron en dos minutos, así que la partida no se registró' },
  fr: { offerDraw: 'Proposer la nulle', drawOfferSent: 'Nulle proposée. En attente de votre adversaire.', drawOfferIncoming: 'Votre adversaire propose la nulle', acceptDraw: 'Accepter la nulle', declineDraw: 'Refuser', drawDeclined: 'Nulle refusée. Vous pourrez la reproposer après votre prochain coup.', gameAborted: 'Partie annulée', gameAbortedWhy: 'Les Blancs n’ont pas joué dans les deux minutes, la partie n’a pas été enregistrée' },
  de: { offerDraw: 'Remis anbieten', drawOfferSent: 'Remis angeboten. Warte auf den Gegner.', drawOfferIncoming: 'Dein Gegner bietet Remis an', acceptDraw: 'Remis annehmen', declineDraw: 'Ablehnen', drawDeclined: 'Remis abgelehnt. Nach deinem nächsten Zug kannst du es erneut anbieten.', gameAborted: 'Partie abgebrochen', gameAbortedWhy: 'Weiß hat innerhalb von zwei Minuten nicht gezogen, die Partie wurde nicht gespeichert' },
  id: { offerDraw: 'Tawarkan remis', drawOfferSent: 'Remis ditawarkan. Menunggu lawan.', drawOfferIncoming: 'Lawan menawarkan remis', acceptDraw: 'Terima remis', declineDraw: 'Tolak', drawDeclined: 'Remis ditolak. Anda bisa menawarkan lagi setelah langkah berikutnya.', gameAborted: 'Partai dibatalkan', gameAbortedWhy: 'Putih tidak melangkah dalam dua menit, jadi partai tidak dicatat' },
  ja: { offerDraw: '引き分けを提案', drawOfferSent: '引き分けを提案しました。相手の返事を待っています。', drawOfferIncoming: '相手が引き分けを提案しています', acceptDraw: '引き分けに同意', declineDraw: '断る', drawDeclined: '引き分けは断られました。次の手を指したあとに再提案できます。', gameAborted: '対局は中止されました', gameAbortedWhy: '白が2分以内に初手を指さなかったため、記録されません' },
  ko: { offerDraw: '무승부 제안', drawOfferSent: '무승부를 제안했어요. 상대의 응답을 기다리는 중이에요.', drawOfferIncoming: '상대가 무승부를 제안했어요', acceptDraw: '무승부 수락', declineDraw: '거절', drawDeclined: '무승부가 거절됐어요. 다음 수를 둔 뒤 다시 제안할 수 있어요.', gameAborted: '대국이 취소됐어요', gameAbortedWhy: '백이 2분 안에 첫 수를 두지 않아 기록되지 않았어요' },
}

/** The end-of-game moment drawn on the canvas (epic moments design §3): titles and the line under the band. */
export interface MomentMessages {
  momentYouWin: string; momentStalemate: string; momentResigned: string; momentFlagFell: string
  momentDraw: string; momentAgain: string; momentByAgreement: string; playAgain: string
}

const momentMessages: Record<Locale, MomentMessages> = {
  'zh-CN': { momentYouWin: '你赢了', momentStalemate: '逼和', momentResigned: '认输', momentFlagFell: '超时', momentDraw: '和棋', momentAgain: '下得不错，再来一局？', momentByAgreement: '双方同意', playAgain: '再来一局' },
  en: { momentYouWin: 'You win', momentStalemate: 'Stalemate', momentResigned: 'Resigned', momentFlagFell: 'Flag fell', momentDraw: 'Draw', momentAgain: 'Well played. Again?', momentByAgreement: 'By agreement', playAgain: 'Play again' },
  es: { momentYouWin: 'Ganas', momentStalemate: 'Ahogado', momentResigned: 'Abandono', momentFlagFell: 'Sin tiempo', momentDraw: 'Tablas', momentAgain: 'Bien jugado. ¿Otra?', momentByAgreement: 'De mutuo acuerdo', playAgain: 'Jugar otra' },
  fr: { momentYouWin: 'Victoire', momentStalemate: 'Pat', momentResigned: 'Abandon', momentFlagFell: 'Temps écoulé', momentDraw: 'Nulle', momentAgain: 'Bien joué. On rejoue ?', momentByAgreement: 'Par accord mutuel', playAgain: 'Rejouer' },
  de: { momentYouWin: 'Gewonnen', momentStalemate: 'Patt', momentResigned: 'Aufgegeben', momentFlagFell: 'Zeit abgelaufen', momentDraw: 'Remis', momentAgain: 'Gut gespielt. Noch eine?', momentByAgreement: 'Vereinbart', playAgain: 'Noch eine Partie' },
  id: { momentYouWin: 'Anda menang', momentStalemate: 'Pat', momentResigned: 'Menyerah', momentFlagFell: 'Waktu habis', momentDraw: 'Remis', momentAgain: 'Permainan bagus. Lagi?', momentByAgreement: 'Disepakati', playAgain: 'Main lagi' },
  ja: { momentYouWin: 'あなたの勝ち', momentStalemate: 'ステイルメイト', momentResigned: '投了', momentFlagFell: '時間切れ', momentDraw: '引き分け', momentAgain: 'いい勝負でした。もう一局？', momentByAgreement: '合意', playAgain: 'もう一局' },
  ko: { momentYouWin: '승리', momentStalemate: '스테일메이트', momentResigned: '기권', momentFlagFell: '시간 초과', momentDraw: '무승부', momentAgain: '잘 두셨어요. 한 판 더?', momentByAgreement: '합의', playAgain: '한 판 더' },
}

export const playMessages: Record<Locale, PlayText> =Object.fromEntries(
  (Object.keys(baseMessages) as Locale[]).map((l) => [l, { ...baseMessages[l], ...endMessages[l], ...pageMessages[l], ...drawMessages[l], ...offerMessages[l], ...resumeMessages[l], ...momentMessages[l] }]),
) as Record<Locale, PlayText>

export type PlayText = PlayMessages & EndMessages & PageMessages & DrawMessages & OfferMessages & ResumeMessages & MomentMessages

// UI strings for the Courses hub and the course pages. Lesson prose lives with the lessons as
// { zh, en } pairs (course/pattern.ts `Bilingual`); every locale other than zh-CN reads the English.
import type { Locale } from './i18n'
import type { Bilingual } from './course/pattern'

export interface CourseMessages {
  // hub
  hubEyebrow: string; hubTitle: string; hubIntro: string
  stages: string; lessonsOpen: string; stagesOpen: string
  comingSoon: string; plannedTopics: string; enterLessons: string; soonNote: string
  hubSourcesTitle: string; hubSources: string
  // shared lesson chrome
  allCourses: string; stageN: string; lessonN: string; chooseLesson: string; contents: string
  lessonsCount: string; prevLesson: string; nextLesson: string
  white: string; black: string; toMove: string
  keyPoints: string; quizEyebrow: string; openInAnalysis: string
  // foundation
  practiceEyebrow: string; practiceHint: string; practiceCorrect: string; practiceWrong: string; resetPosition: string
  rulingLabel: string; rulingReveal: string
  // mates drill
  patternHeading: string; drillEyebrow: string; drillTitle: string
  findMove: string; replyPlayed: string; continueLine: string; prevStep: string; showAnswer: string; restartLine: string
  correct: string; alsoCorrect: string; wrongMove: string; lineDone: string
  boardOrButtons: string
  transferEyebrow: string; transferTitle: string; transferIntro: string; transferReveal: string; solution: string; defenseTitle: string
  sourceConstructed: string; sourceHistorical: string
  // spaced review (SpacedReviewCard labels)
  reviewEyebrow: string; reviewTitle: string; reviewIntro: string; reviewLoading: string
  reviewToday: string; reviewNextDay: string; reviewWeek: string
  reviewAllDone: string; reviewSynced: string; reviewSchedule: string; reviewReadyHint: string
  // coming soon pages and the game-end mate card
  soonTitle: string; soonBody: string; learnThisMate: string
  // opening course (opening/course.ts) and the opening chip's lesson link
  openingHeroTitle: string; openingHeroCopy: string; ideasEyebrow: string; plansTitle: string
  mainLineEyebrow: string; mainLineTitle: string; playLineHint: string; notTheLine: string; nextMove: string; lineStart: string; lineComplete: string
  trapsEyebrow: string; trapsTitle: string; findRefutation: string; notRefutation: string; alsoRefutes: string; betterWas: string
  outcomeMate: string; outcomeMaterial: string; outcomeRegain: string; outcomeCastling: string; outcomeTrapped: string
  classicLink: string; learnThisOpening: string; openingSources: string
  /** guests: the mate card's lesson link, through sign-in (courses need an account) */
  signInToLearnMate: string
}

const zh: CourseMessages = {
  openingHeroTitle: '理解开局，而不是背着法', openingHeroCopy: '十二种常见开局。每课讲清双方的想法和典型计划，在棋盘上亲手走一遍主线，再看一两个最常见的陷阱或错误。课程里的开局名称与复盘时显示的开局名称一致。', ideasEyebrow: '核心想法', plansTitle: '典型计划', mainLineEyebrow: '主线', mainLineTitle: '亲手走一遍主线', playLineHint: '在棋盘上替双方走出每一步，或者点“下一步”。', notTheLine: '{move} 是合法着，但主线在这里走的是另一步。再试一次，或者点“下一步”。', nextMove: '下一步', lineStart: '起始局面', lineComplete: '主线走完了：{name}', trapsEyebrow: '陷阱与常见错误', trapsTitle: '别人走错时，你能抓住吗？', findRefutation: '{side}刚走了 {move}。找出惩罚它的一步。', notRefutation: '{move} 不是这里的惩罚手段。再想一想。', alsoRefutes: '{move} 也可以。课程按主线 {main} 继续。', betterWas: '应该怎么走：{move}', outcomeMate: '将死。', outcomeMaterial: '赢得子力。', outcomeRegain: '兵被吃回，贪吃没有得到任何东西。', outcomeCastling: '犯错的一方失去了易位权。', outcomeTrapped: '棋子被困住，只能换几个兵。', classicLink: '看一盘这个开局的名局 →', learnThisOpening: '学习这个开局 ›', openingSources: '开局名称和 ECO 编号来自 lichess-org/chess-openings 开局库（CC0），与复盘中显示开局名称的是同一份数据。课程中的每一步都由本站的走法生成器核对过。',
  hubEyebrow: '从规则到独立复盘', hubTitle: '国际象棋学习路线',
  hubIntro: '路线共八个阶段。已开放的课程都可以在棋盘上练习：每个局面和每一步都由本站的走法生成器在自动测试中逐步核对过。其余阶段正在编写，完成审核后才会开放。',
  stages: '阶段', lessonsOpen: '已开放课程', stagesOpen: '已开放阶段',
  comingSoon: '即将推出', plannedTopics: '计划内容', enterLessons: '进入 {count} 课 →',
  soonNote: '这一阶段正在编写。所有局面通过校验后才会开放。',
  hubSourcesTitle: '课程资料', hubSources: '课文为本站原创。例局要么是为课程专门构造的局面，要么是公有领域的历史对局着法；每一步都由本站的规则内核校验。',
  allCourses: '← 学习路线', stageN: '第 {n} 阶段', lessonN: '第 {n} 课', chooseLesson: '选择课程', contents: '课程目录',
  lessonsCount: '{n} 课', prevLesson: '上一课', nextLesson: '下一课',
  white: '白方', black: '黑方', toMove: '{side}走',
  keyPoints: '要记住', quizEyebrow: '本课检查', openInAnalysis: '在推演页打开 →',
  practiceEyebrow: '棋盘练习', practiceHint: '直接在棋盘上走：先点棋子，再点目标格。',
  practiceCorrect: '对了。', practiceWrong: '{move} 是合法着，但不是这道题要的。再想一想。', resetPosition: '重新开始',
  rulingLabel: '规则判断', rulingReveal: '先写下你的答案，再看解析',
  patternHeading: '怎样认出这个杀法', drillEyebrow: '逐步练习', drillTitle: '找出进攻方的每一步',
  findMove: '{side}走：找出这一步', replyPlayed: '{side}应着：{move}', continueLine: '继续 →', prevStep: '上一步', showAnswer: '显示答案', restartLine: '从头再来',
  correct: '正确：{move}', alsoCorrect: '{move} 也同样快地将死，算对。课程继续沿主线 {main} 讲解。', wrongMove: '{move} 不能这么快将死。再试一次。',
  lineDone: '将死。',
  boardOrButtons: '可以在棋盘上走，也可以点下面的选项。',
  transferEyebrow: '换个局面', transferTitle: '在这里还能认出“{name}”吗？', transferIntro: '先自己找出第一步，再显示选项。', transferReveal: '我想好了，显示选项', solution: '完整解法：{line}', defenseTitle: '防守方应该怎么避免',
  sourceConstructed: '为本课构造的局面', sourceHistorical: '历史对局（公有领域着法）',
  reviewEyebrow: '间隔复习', reviewTitle: '今天学会，明天还能自己做出来', reviewIntro: '先不看课文，凭记忆完成下面几项：', reviewLoading: '正在读取学习进度…',
  reviewToday: '今天完成', reviewNextDay: '第二天复习', reviewWeek: '一周后复习',
  reviewAllDone: '这一轮复习完成了。进度会随账号同步。', reviewSynced: '进度会随账号同步；离线时也可以继续，联网后自动合并。',
  reviewSchedule: '完成本课并安排复习', reviewReadyHint: '答对本课检查后即可安排复习',
  soonTitle: '这一阶段即将推出', soonBody: '我们正在为国际象棋重写这一阶段。所有局面都通过走法生成器校验后才会开放。现在可以先学习已开放的阶段。',
  learnThisMate: '学习这个杀法 ›',
  signInToLearnMate: '登录后学习这个杀法 ›',
}

const en: CourseMessages = {
  openingHeroTitle: 'Understand openings instead of memorising them', openingHeroCopy: 'Twelve common openings. Each lesson explains both sides\' ideas and typical plans, has you play the main line on the board, and shows one or two of the most common traps or mistakes. The opening names match the ones shown when you review a game.', ideasEyebrow: 'Key ideas', plansTitle: 'Typical plans', mainLineEyebrow: 'Main line', mainLineTitle: 'Play through the main line', playLineHint: 'Play every move on the board for both sides, or press Next.', notTheLine: '{move} is legal, but the main line goes another way here. Try again, or press Next.', nextMove: 'Next', lineStart: 'Start position', lineComplete: 'Main line complete: {name}', trapsEyebrow: 'Traps and common mistakes', trapsTitle: 'Can you punish the mistake?', findRefutation: '{side} has just played {move}. Find the move that punishes it.', notRefutation: '{move} is not the punishment here. Think again.', alsoRefutes: '{move} works too. The lesson continues with {main}.', betterWas: 'What to play instead: {move}', outcomeMate: 'Checkmate.', outcomeMaterial: 'Material is won.', outcomeRegain: 'The pawn is won back: the grab gained nothing.', outcomeCastling: 'The side that erred has lost the right to castle.', outcomeTrapped: 'The piece is trapped and can only be given up for pawns.', classicLink: 'See a famous game in this opening →', learnThisOpening: 'Learn this opening ›', openingSources: 'Opening names and ECO codes come from the lichess-org/chess-openings book (CC0), the same data that names openings when you review a game. Every move in these lessons is checked by the site\'s move generator.',
  hubEyebrow: 'From the rules to reviewing your own games', hubTitle: 'Chess learning path',
  hubIntro: 'The path has eight stages. Every open lesson is practised on the board, and every position and move in it is checked by this site’s move generator in automated tests. The other stages are being written and open once they pass review.',
  stages: 'Stages', lessonsOpen: 'Lessons open', stagesOpen: 'Stages open',
  comingSoon: 'Coming soon', plannedTopics: 'Planned topics', enterLessons: 'Start {count} lessons →',
  soonNote: 'This stage is being written. It opens once every position has been checked.',
  hubSourcesTitle: 'About the material', hubSources: 'The lessons are written for this site. Positions are either constructed for the course or taken from public-domain historical games, and every move is checked by the site’s own rules engine.',
  allCourses: '← Learning path', stageN: 'Stage {n}', lessonN: 'Lesson {n}', chooseLesson: 'Choose a lesson', contents: 'Lessons',
  lessonsCount: '{n} lessons', prevLesson: 'Previous lesson', nextLesson: 'Next lesson',
  white: 'White', black: 'Black', toMove: '{side} to move',
  keyPoints: 'Remember', quizEyebrow: 'Check yourself', openInAnalysis: 'Open in Analysis →',
  practiceEyebrow: 'On the board', practiceHint: 'Play the move on the board: tap a piece, then its target square.',
  practiceCorrect: 'Correct.', practiceWrong: '{move} is legal, but it is not what this exercise asks for. Try again.', resetPosition: 'Reset',
  rulingLabel: 'Rules question', rulingReveal: 'Decide first, then show the answer',
  patternHeading: 'How to recognise it', drillEyebrow: 'Step by step', drillTitle: 'Find every move for the attacker',
  findMove: '{side} to move: find the move', replyPlayed: '{side} replies {move}', continueLine: 'Continue →', prevStep: 'Back', showAnswer: 'Show the answer', restartLine: 'Start again',
  correct: 'Correct: {move}', alsoCorrect: '{move} mates just as fast, so it counts. The lesson continues with {main}.', wrongMove: '{move} does not mate that fast. Try again.',
  lineDone: 'Checkmate.',
  boardOrButtons: 'Play on the board or pick one of the choices below.',
  transferEyebrow: 'New position', transferTitle: 'Can you spot the {name} here?', transferIntro: 'Find the first move yourself before you show the choices.', transferReveal: 'I have a move, show the choices', solution: 'Full solution: {line}', defenseTitle: 'How the defender avoids it',
  sourceConstructed: 'Position constructed for this lesson', sourceHistorical: 'Historical game (public-domain moves)',
  reviewEyebrow: 'Spaced review', reviewTitle: 'Understand it today, still solve it tomorrow', reviewIntro: 'Without rereading the lesson, try these from memory:', reviewLoading: 'Loading your progress…',
  reviewToday: 'Done today', reviewNextDay: 'Review tomorrow', reviewWeek: 'Review in a week',
  reviewAllDone: 'This review round is complete. Progress syncs with your account.', reviewSynced: 'Progress syncs with your account. You can keep going offline; it merges when you reconnect.',
  reviewSchedule: 'Finish the lesson and schedule reviews', reviewReadyHint: 'Answer the check question correctly to schedule reviews',
  soonTitle: 'This stage is coming soon', soonBody: 'We are rewriting this stage for chess. It opens once every position has been checked by the move generator. Meanwhile, start with the stages that are already open.',
  learnThisMate: 'Learn this mate ›',
  signInToLearnMate: 'Sign in to learn this mate ›',
}

const es: CourseMessages = {
  openingHeroTitle: 'Entender las aperturas en lugar de memorizarlas', openingHeroCopy: 'Doce aperturas habituales. Cada lección explica las ideas y los planes típicos de ambos bandos, te hace jugar la línea principal en el tablero y muestra una o dos de las trampas o errores más comunes. Los nombres de las aperturas coinciden con los que ves al revisar una partida.', ideasEyebrow: 'Ideas clave', plansTitle: 'Planes típicos', mainLineEyebrow: 'Línea principal', mainLineTitle: 'Juega la línea principal', playLineHint: 'Juega cada jugada en el tablero para ambos bandos, o pulsa Siguiente.', notTheLine: '{move} es legal, pero la línea principal sigue de otra forma aquí. Inténtalo de nuevo o pulsa Siguiente.', nextMove: 'Siguiente', lineStart: 'Posición inicial', lineComplete: 'Línea principal completa: {name}', trapsEyebrow: 'Trampas y errores comunes', trapsTitle: '¿Sabes castigar el error?', findRefutation: 'Las {side} acaban de jugar {move}. Encuentra la jugada que lo castiga.', notRefutation: '{move} no es el castigo aquí. Piénsalo otra vez.', alsoRefutes: '{move} también funciona. La lección sigue con {main}.', betterWas: 'Lo que había que jugar: {move}', outcomeMate: 'Jaque mate.', outcomeMaterial: 'Se gana material.', outcomeRegain: 'Se recupera el peón: la captura no ganó nada.', outcomeCastling: 'El bando que se equivocó ya no puede enrocar.', outcomeTrapped: 'La pieza queda atrapada y solo puede entregarse a cambio de peones.', classicLink: 'Ver una partida famosa con esta apertura →', learnThisOpening: 'Aprender esta apertura ›', openingSources: 'Los nombres y códigos ECO proceden del libro lichess-org/chess-openings (CC0), los mismos datos que nombran la apertura al revisar una partida. Cada jugada de estas lecciones la comprueba el generador de jugadas del sitio.',
  hubSources: 'Las lecciones están escritas para este sitio. Las posiciones se construyeron para el curso o proceden de partidas históricas de dominio público, y cada jugada la comprueba el motor de reglas del propio sitio.',
  patternHeading: 'Cómo reconocerlo', drillEyebrow: 'Paso a paso', drillTitle: 'Encuentra cada jugada del bando atacante',
  transferTitle: '¿Reconoces aquí el patrón «{name}»?', transferIntro: 'Busca tú la primera jugada antes de ver las opciones.', solution: 'Solución completa: {line}', defenseTitle: 'Cómo lo evita el defensor',
  sourceConstructed: 'Posición construida para esta lección', sourceHistorical: 'Partida histórica (jugadas de dominio público)',
  reviewTitle: 'Entiéndelo hoy y resuélvelo también mañana', reviewIntro: 'Sin releer la lección, intenta esto de memoria:',
  reviewAllDone: 'Has completado esta ronda de repaso. El progreso se sincroniza con tu cuenta.', reviewSynced: 'El progreso se sincroniza con tu cuenta. Puedes seguir sin conexión; se combina al volver a conectarte.',
  hubEyebrow: 'De las reglas al análisis de tus partidas', hubTitle: 'Ruta de aprendizaje de ajedrez',
  hubIntro: 'La ruta tiene ocho etapas. Cada lección abierta se practica en el tablero, y cada posición y jugada se comprueba con el generador de jugadas del sitio en pruebas automáticas. Las demás etapas se están escribiendo y se abrirán cuando pasen la revisión. Las lecciones están en inglés.',
  stages: 'Etapas', lessonsOpen: 'Lecciones abiertas', stagesOpen: 'Etapas abiertas',
  comingSoon: 'Próximamente', plannedTopics: 'Temas previstos', enterLessons: 'Empezar {count} lecciones →',
  soonNote: 'Esta etapa se está escribiendo. Se abrirá cuando todas las posiciones estén comprobadas.',
  hubSourcesTitle: 'Sobre el material',
  allCourses: '← Ruta de aprendizaje', stageN: 'Etapa {n}', lessonN: 'Lección {n}', chooseLesson: 'Elige una lección', contents: 'Lecciones',
  lessonsCount: '{n} lecciones', prevLesson: 'Lección anterior', nextLesson: 'Lección siguiente',
  white: 'blancas', black: 'negras', toMove: 'Juegan las {side}',
  keyPoints: 'Para recordar', quizEyebrow: 'Comprueba lo aprendido', openInAnalysis: 'Abrir en Análisis →',
  practiceEyebrow: 'En el tablero', practiceHint: 'Juega en el tablero: toca una pieza y luego su casilla de destino.',
  practiceCorrect: 'Correcto.', practiceWrong: '{move} es legal, pero no es lo que pide el ejercicio. Inténtalo de nuevo.', resetPosition: 'Reiniciar',
  rulingLabel: 'Pregunta de reglas', rulingReveal: 'Decide primero y luego mira la respuesta',
  findMove: 'Juegan las {side}: encuentra la jugada', replyPlayed: 'Las {side} responden {move}', continueLine: 'Continuar →', prevStep: 'Atrás', showAnswer: 'Ver la respuesta', restartLine: 'Empezar de nuevo',
  correct: 'Correcto: {move}', alsoCorrect: '{move} también da mate igual de rápido, así que vale. La lección sigue con {main}.', wrongMove: '{move} no da mate tan rápido. Inténtalo de nuevo.',
  lineDone: 'Jaque mate.', boardOrButtons: 'Juega en el tablero o elige una de las opciones.',
  transferEyebrow: 'Nueva posición', transferReveal: 'Ya tengo una jugada, ver opciones',
  reviewEyebrow: 'Repaso espaciado', reviewLoading: 'Cargando tu progreso…', reviewToday: 'Hecho hoy', reviewNextDay: 'Repasar mañana', reviewWeek: 'Repasar en una semana',
  reviewSchedule: 'Terminar la lección y programar repasos', reviewReadyHint: 'Responde bien la pregunta para programar repasos',
  soonTitle: 'Esta etapa llegará pronto', soonBody: 'Estamos reescribiendo esta etapa para el ajedrez. Se abrirá cuando todas las posiciones estén comprobadas por el generador de jugadas. Mientras tanto, empieza por las etapas abiertas.',
  learnThisMate: 'Aprender este mate ›',
  signInToLearnMate: 'Inicia sesión para aprender este mate ›',
}

const fr: CourseMessages = {
  openingHeroTitle: 'Comprendre les ouvertures plutôt que les apprendre par cœur', openingHeroCopy: 'Douze ouvertures courantes. Chaque leçon explique les idées et les plans typiques des deux camps, vous fait jouer la ligne principale sur l’échiquier et montre un ou deux des pièges ou erreurs les plus fréquents. Les noms d’ouvertures sont ceux affichés quand vous analysez une partie.', ideasEyebrow: 'Idées clés', plansTitle: 'Plans typiques', mainLineEyebrow: 'Ligne principale', mainLineTitle: 'Jouez la ligne principale', playLineHint: 'Jouez chaque coup sur l’échiquier pour les deux camps, ou appuyez sur Suivant.', notTheLine: '{move} est légal, mais la ligne principale continue autrement ici. Réessayez ou appuyez sur Suivant.', nextMove: 'Suivant', lineStart: 'Position de départ', lineComplete: 'Ligne principale terminée : {name}', trapsEyebrow: 'Pièges et erreurs fréquentes', trapsTitle: 'Saurez-vous punir l’erreur ?', findRefutation: 'Les {side} viennent de jouer {move}. Trouvez le coup qui le punit.', notRefutation: '{move} n’est pas la punition ici. Réfléchissez encore.', alsoRefutes: '{move} fonctionne aussi. La leçon continue avec {main}.', betterWas: 'Ce qu’il fallait jouer : {move}', outcomeMate: 'Échec et mat.', outcomeMaterial: 'Du matériel est gagné.', outcomeRegain: 'Le pion est repris : la prise n’a rien rapporté.', outcomeCastling: 'Le camp fautif a perdu le droit de roquer.', outcomeTrapped: 'La pièce est enfermée et ne peut être rendue que contre des pions.', classicLink: 'Voir une partie célèbre dans cette ouverture →', learnThisOpening: 'Apprendre cette ouverture ›', openingSources: 'Les noms et codes ECO viennent du livre lichess-org/chess-openings (CC0), les mêmes données qui nomment l’ouverture quand vous analysez une partie. Chaque coup de ces leçons est vérifié par le générateur de coups du site.',
  hubSources: 'Les leçons sont écrites pour ce site. Les positions sont soit construites pour le cours, soit tirées de parties historiques du domaine public, et chaque coup est vérifié par le moteur de règles du site.',
  patternHeading: 'Comment le reconnaître', drillEyebrow: 'Pas à pas', drillTitle: 'Trouvez chaque coup du camp qui attaque',
  transferTitle: 'Reconnaissez-vous ici le motif « {name} » ?', transferIntro: 'Cherchez vous-même le premier coup avant d’afficher les choix.', solution: 'Solution complète : {line}', defenseTitle: 'Comment le défenseur l’évite',
  sourceConstructed: 'Position construite pour cette leçon', sourceHistorical: 'Partie historique (coups du domaine public)',
  reviewTitle: 'Comprendre aujourd’hui, savoir encore le faire demain', reviewIntro: 'Sans relire la leçon, essayez de mémoire :',
  reviewAllDone: 'Cette série de révisions est terminée. La progression est synchronisée avec votre compte.', reviewSynced: 'La progression est synchronisée avec votre compte. Vous pouvez continuer hors ligne ; tout est fusionné à la reconnexion.',
  hubEyebrow: 'Des règles à l’analyse de vos parties', hubTitle: 'Parcours d’apprentissage des échecs',
  hubIntro: 'Le parcours compte huit étapes. Chaque leçon ouverte se pratique sur l’échiquier, et chaque position et chaque coup sont vérifiés par le générateur de coups du site dans des tests automatiques. Les autres étapes sont en cours d’écriture et ouvriront une fois relues. Les leçons sont en anglais.',
  stages: 'Étapes', lessonsOpen: 'Leçons ouvertes', stagesOpen: 'Étapes ouvertes',
  comingSoon: 'Bientôt', plannedTopics: 'Thèmes prévus', enterLessons: 'Commencer {count} leçons →',
  soonNote: 'Cette étape est en cours d’écriture. Elle ouvrira quand toutes les positions auront été vérifiées.',
  hubSourcesTitle: 'À propos du contenu',
  allCourses: '← Parcours', stageN: 'Étape {n}', lessonN: 'Leçon {n}', chooseLesson: 'Choisir une leçon', contents: 'Leçons',
  lessonsCount: '{n} leçons', prevLesson: 'Leçon précédente', nextLesson: 'Leçon suivante',
  white: 'Blancs', black: 'Noirs', toMove: 'Trait aux {side}',
  keyPoints: 'À retenir', quizEyebrow: 'Vérifiez vos acquis', openInAnalysis: 'Ouvrir dans l’analyse →',
  practiceEyebrow: 'Sur l’échiquier', practiceHint: 'Jouez sur l’échiquier : touchez une pièce, puis sa case d’arrivée.',
  practiceCorrect: 'Exact.', practiceWrong: '{move} est légal, mais ce n’est pas ce que demande l’exercice. Réessayez.', resetPosition: 'Recommencer',
  rulingLabel: 'Question de règles', rulingReveal: 'Décidez d’abord, puis affichez la réponse',
  findMove: 'Trait aux {side} : trouvez le coup', replyPlayed: 'Les {side} répondent {move}', continueLine: 'Continuer →', prevStep: 'Retour', showAnswer: 'Voir la réponse', restartLine: 'Recommencer',
  correct: 'Exact : {move}', alsoCorrect: '{move} mate tout aussi vite, c’est accepté. La leçon continue avec {main}.', wrongMove: '{move} ne mate pas aussi vite. Réessayez.',
  lineDone: 'Échec et mat.', boardOrButtons: 'Jouez sur l’échiquier ou choisissez une des propositions.',
  transferEyebrow: 'Nouvelle position', transferReveal: 'J’ai un coup, afficher les choix',
  reviewEyebrow: 'Révision espacée', reviewLoading: 'Chargement de votre progression…', reviewToday: 'Fait aujourd’hui', reviewNextDay: 'Réviser demain', reviewWeek: 'Réviser dans une semaine',
  reviewSchedule: 'Terminer la leçon et planifier les révisions', reviewReadyHint: 'Répondez juste à la question pour planifier les révisions',
  soonTitle: 'Cette étape arrive bientôt', soonBody: 'Nous réécrivons cette étape pour les échecs. Elle ouvrira quand toutes les positions auront été vérifiées par le générateur de coups. En attendant, commencez par les étapes déjà ouvertes.',
  learnThisMate: 'Apprendre ce mat ›',
  signInToLearnMate: 'Connectez-vous pour apprendre ce mat ›',
}

const de: CourseMessages = {
  openingHeroTitle: 'Eröffnungen verstehen statt auswendig lernen', openingHeroCopy: 'Zwölf gängige Eröffnungen. Jede Lektion erklärt die Ideen und typischen Pläne beider Seiten, lässt dich die Hauptvariante am Brett spielen und zeigt ein oder zwei der häufigsten Fallen oder Fehler. Die Eröffnungsnamen sind dieselben wie bei der Partieanalyse.', ideasEyebrow: 'Kernideen', plansTitle: 'Typische Pläne', mainLineEyebrow: 'Hauptvariante', mainLineTitle: 'Spiel die Hauptvariante durch', playLineHint: 'Zieh jeden Zug für beide Seiten auf dem Brett oder tippe auf Weiter.', notTheLine: '{move} ist legal, aber die Hauptvariante geht hier anders weiter. Versuch es noch einmal oder tippe auf Weiter.', nextMove: 'Weiter', lineStart: 'Ausgangsstellung', lineComplete: 'Hauptvariante beendet: {name}', trapsEyebrow: 'Fallen und typische Fehler', trapsTitle: 'Kannst du den Fehler bestrafen?', findRefutation: '{side} hat gerade {move} gespielt. Finde den Zug, der das bestraft.', notRefutation: '{move} ist hier nicht die Widerlegung. Denk noch einmal nach.', alsoRefutes: '{move} geht auch. Die Lektion geht mit {main} weiter.', betterWas: 'Besser wäre gewesen: {move}', outcomeMate: 'Schachmatt.', outcomeMaterial: 'Material ist gewonnen.', outcomeRegain: 'Der Bauer ist zurückgewonnen: das Schlagen hat nichts gebracht.', outcomeCastling: 'Die Seite, die den Fehler gemacht hat, darf nicht mehr rochieren.', outcomeTrapped: 'Die Figur ist gefangen und kann nur noch gegen Bauern hergegeben werden.', classicLink: 'Eine berühmte Partie mit dieser Eröffnung ansehen →', learnThisOpening: 'Diese Eröffnung lernen ›', openingSources: 'Eröffnungsnamen und ECO-Codes stammen aus dem Eröffnungsbuch lichess-org/chess-openings (CC0), denselben Daten, die bei der Partieanalyse die Eröffnung benennen. Jeder Zug dieser Lektionen wird vom Zuggenerator der Seite geprüft.',
  hubSources: 'Die Lektionen wurden für diese Seite geschrieben. Die Stellungen sind entweder für den Kurs konstruiert oder stammen aus gemeinfreien historischen Partien, und jeder Zug wird von der Regel-Engine der Seite geprüft.',
  patternHeading: 'So erkennst du es', drillEyebrow: 'Schritt für Schritt', drillTitle: 'Finde jeden Zug der angreifenden Seite',
  transferTitle: 'Erkennst du hier das Muster „{name}“?', transferIntro: 'Such den ersten Zug selbst, bevor du die Auswahl anzeigst.', solution: 'Vollständige Lösung: {line}', defenseTitle: 'So vermeidet es der Verteidiger',
  sourceConstructed: 'Für diese Lektion konstruierte Stellung', sourceHistorical: 'Historische Partie (gemeinfreie Züge)',
  reviewTitle: 'Heute verstehen, morgen noch selbst lösen', reviewIntro: 'Ohne die Lektion erneut zu lesen, versuch Folgendes aus dem Gedächtnis:',
  reviewAllDone: 'Diese Wiederholungsrunde ist abgeschlossen. Der Fortschritt wird mit deinem Konto synchronisiert.', reviewSynced: 'Der Fortschritt wird mit deinem Konto synchronisiert. Du kannst offline weitermachen; beim nächsten Verbinden wird zusammengeführt.',
  hubEyebrow: 'Von den Regeln zur Analyse eigener Partien', hubTitle: 'Schach-Lernpfad',
  hubIntro: 'Der Pfad hat acht Stufen. Jede offene Lektion wird am Brett geübt, und jede Stellung und jeder Zug darin wird in automatischen Tests vom Zuggenerator der Seite geprüft. Die übrigen Stufen werden gerade geschrieben und öffnen nach der Prüfung. Die Lektionen sind auf Englisch.',
  stages: 'Stufen', lessonsOpen: 'Offene Lektionen', stagesOpen: 'Offene Stufen',
  comingSoon: 'Demnächst', plannedTopics: 'Geplante Themen', enterLessons: '{count} Lektionen starten →',
  soonNote: 'Diese Stufe wird gerade geschrieben. Sie öffnet, sobald alle Stellungen geprüft sind.',
  hubSourcesTitle: 'Zum Material',
  allCourses: '← Lernpfad', stageN: 'Stufe {n}', lessonN: 'Lektion {n}', chooseLesson: 'Lektion wählen', contents: 'Lektionen',
  lessonsCount: '{n} Lektionen', prevLesson: 'Vorherige Lektion', nextLesson: 'Nächste Lektion',
  white: 'Weiß', black: 'Schwarz', toMove: '{side} am Zug',
  keyPoints: 'Merken', quizEyebrow: 'Selbsttest', openInAnalysis: 'In der Analyse öffnen →',
  practiceEyebrow: 'Am Brett', practiceHint: 'Zieh auf dem Brett: erst die Figur antippen, dann das Zielfeld.',
  practiceCorrect: 'Richtig.', practiceWrong: '{move} ist legal, aber nicht das, was die Aufgabe verlangt. Versuch es noch einmal.', resetPosition: 'Zurücksetzen',
  rulingLabel: 'Regelfrage', rulingReveal: 'Erst entscheiden, dann die Antwort zeigen',
  findMove: '{side} am Zug: finde den Zug', replyPlayed: '{side} antwortet {move}', continueLine: 'Weiter →', prevStep: 'Zurück', showAnswer: 'Antwort zeigen', restartLine: 'Von vorn',
  correct: 'Richtig: {move}', alsoCorrect: '{move} setzt genauso schnell matt und zählt. Die Lektion geht mit {main} weiter.', wrongMove: '{move} setzt nicht so schnell matt. Versuch es noch einmal.',
  lineDone: 'Schachmatt.', boardOrButtons: 'Zieh auf dem Brett oder wähle eine der Möglichkeiten unten.',
  transferEyebrow: 'Neue Stellung', transferReveal: 'Ich habe einen Zug, Auswahl zeigen',
  reviewEyebrow: 'Verteiltes Wiederholen', reviewLoading: 'Fortschritt wird geladen…', reviewToday: 'Heute erledigt', reviewNextDay: 'Morgen wiederholen', reviewWeek: 'In einer Woche wiederholen',
  reviewSchedule: 'Lektion abschließen und Wiederholungen planen', reviewReadyHint: 'Beantworte die Kontrollfrage richtig, um Wiederholungen zu planen',
  soonTitle: 'Diese Stufe kommt bald', soonBody: 'Wir schreiben diese Stufe für Schach neu. Sie öffnet, sobald alle Stellungen vom Zuggenerator geprüft sind. Bis dahin kannst du mit den offenen Stufen beginnen.',
  learnThisMate: 'Dieses Matt lernen ›',
  signInToLearnMate: 'Anmelden und dieses Matt lernen ›',
}

const id: CourseMessages = {
  openingHeroTitle: 'Pahami pembukaan, bukan menghafalnya', openingHeroCopy: 'Dua belas pembukaan yang umum. Setiap pelajaran menjelaskan ide dan rencana khas kedua pihak, mengajak Anda memainkan jalur utama di papan, dan menunjukkan satu atau dua jebakan atau kesalahan yang paling sering terjadi. Nama pembukaan sama dengan yang tampil saat Anda mengulas partai.', ideasEyebrow: 'Ide utama', plansTitle: 'Rencana khas', mainLineEyebrow: 'Jalur utama', mainLineTitle: 'Mainkan jalur utama', playLineHint: 'Jalankan setiap langkah di papan untuk kedua pihak, atau tekan Berikutnya.', notTheLine: '{move} sah, tetapi jalur utama berlanjut dengan langkah lain di sini. Coba lagi atau tekan Berikutnya.', nextMove: 'Berikutnya', lineStart: 'Posisi awal', lineComplete: 'Jalur utama selesai: {name}', trapsEyebrow: 'Jebakan dan kesalahan umum', trapsTitle: 'Bisakah Anda menghukum kesalahannya?', findRefutation: '{side} baru saja memainkan {move}. Temukan langkah yang menghukumnya.', notRefutation: '{move} bukan hukumannya di sini. Pikirkan lagi.', alsoRefutes: '{move} juga berhasil. Pelajaran berlanjut dengan {main}.', betterWas: 'Yang seharusnya dimainkan: {move}', outcomeMate: 'Skakmat.', outcomeMaterial: 'Materi berhasil dimenangkan.', outcomeRegain: 'Pion direbut kembali: memakan tadi tidak menghasilkan apa-apa.', outcomeCastling: 'Pihak yang salah kehilangan hak rokade.', outcomeTrapped: 'Buahnya terjebak dan hanya bisa ditukar dengan beberapa pion.', classicLink: 'Lihat partai terkenal dengan pembukaan ini →', learnThisOpening: 'Pelajari pembukaan ini ›', openingSources: 'Nama pembukaan dan kode ECO berasal dari buku lichess-org/chess-openings (CC0), data yang sama yang menamai pembukaan saat Anda mengulas partai. Setiap langkah dalam pelajaran ini diperiksa oleh generator langkah situs ini.',
  hubSources: 'Pelajaran ditulis khusus untuk situs ini. Posisinya dibuat untuk kursus ini atau diambil dari partai bersejarah yang berstatus domain publik, dan setiap langkah diperiksa oleh mesin aturan situs ini.',
  patternHeading: 'Cara mengenalinya', drillEyebrow: 'Langkah demi langkah', drillTitle: 'Temukan setiap langkah pihak penyerang',
  transferTitle: 'Bisakah Anda mengenali pola {name} di sini?', transferIntro: 'Cari sendiri langkah pertama sebelum menampilkan pilihan.', solution: 'Solusi lengkap: {line}', defenseTitle: 'Cara pihak bertahan menghindarinya',
  sourceConstructed: 'Posisi yang dibuat untuk pelajaran ini', sourceHistorical: 'Partai bersejarah (langkah domain publik)',
  reviewTitle: 'Pahami hari ini, tetap bisa memecahkannya besok', reviewIntro: 'Tanpa membaca ulang pelajaran, coba kerjakan ini dari ingatan:',
  reviewAllDone: 'Putaran ulasan ini selesai. Kemajuan disinkronkan dengan akun Anda.', reviewSynced: 'Kemajuan disinkronkan dengan akun Anda. Anda bisa lanjut saat offline; semuanya digabung saat tersambung lagi.',
  hubEyebrow: 'Dari aturan hingga mengulas partai sendiri', hubTitle: 'Jalur belajar catur',
  hubIntro: 'Jalur ini terdiri dari delapan tahap. Setiap pelajaran yang terbuka dilatih di papan, dan setiap posisi serta langkahnya diperiksa oleh generator langkah situs ini dalam pengujian otomatis. Tahap lainnya sedang ditulis dan akan dibuka setelah lolos peninjauan. Pelajaran tersedia dalam bahasa Inggris.',
  stages: 'Tahap', lessonsOpen: 'Pelajaran terbuka', stagesOpen: 'Tahap terbuka',
  comingSoon: 'Segera hadir', plannedTopics: 'Topik yang direncanakan', enterLessons: 'Mulai {count} pelajaran →',
  soonNote: 'Tahap ini sedang ditulis. Tahap ini dibuka setelah semua posisi diperiksa.',
  hubSourcesTitle: 'Tentang materi',
  allCourses: '← Jalur belajar', stageN: 'Tahap {n}', lessonN: 'Pelajaran {n}', chooseLesson: 'Pilih pelajaran', contents: 'Daftar pelajaran',
  lessonsCount: '{n} pelajaran', prevLesson: 'Pelajaran sebelumnya', nextLesson: 'Pelajaran berikutnya',
  white: 'Putih', black: 'Hitam', toMove: 'Giliran {side}',
  keyPoints: 'Ingat', quizEyebrow: 'Uji diri', openInAnalysis: 'Buka di Analisis →',
  practiceEyebrow: 'Di papan', practiceHint: 'Jalankan langkah di papan: ketuk bidak, lalu petak tujuannya.',
  practiceCorrect: 'Benar.', practiceWrong: '{move} sah, tetapi bukan yang diminta latihan ini. Coba lagi.', resetPosition: 'Ulangi',
  rulingLabel: 'Soal aturan', rulingReveal: 'Putuskan dulu, lalu lihat jawabannya',
  findMove: 'Giliran {side}: temukan langkahnya', replyPlayed: '{side} membalas {move}', continueLine: 'Lanjut →', prevStep: 'Kembali', showAnswer: 'Tunjukkan jawaban', restartLine: 'Mulai lagi',
  correct: 'Benar: {move}', alsoCorrect: '{move} juga mematikan sama cepatnya, jadi dihitung benar. Pelajaran berlanjut dengan {main}.', wrongMove: '{move} tidak mematikan secepat itu. Coba lagi.',
  lineDone: 'Skakmat.', boardOrButtons: 'Jalankan di papan atau pilih salah satu opsi di bawah.',
  transferEyebrow: 'Posisi baru', transferReveal: 'Saya sudah punya langkah, tampilkan pilihan',
  reviewEyebrow: 'Ulasan berkala', reviewLoading: 'Memuat kemajuan Anda…', reviewToday: 'Selesai hari ini', reviewNextDay: 'Ulas besok', reviewWeek: 'Ulas seminggu lagi',
  reviewSchedule: 'Selesaikan pelajaran dan jadwalkan ulasan', reviewReadyHint: 'Jawab soal uji dengan benar untuk menjadwalkan ulasan',
  soonTitle: 'Tahap ini segera hadir', soonBody: 'Kami sedang menulis ulang tahap ini untuk catur. Tahap ini dibuka setelah semua posisi diperiksa oleh generator langkah. Sementara itu, mulailah dari tahap yang sudah terbuka.',
  learnThisMate: 'Pelajari skakmat ini ›',
  signInToLearnMate: 'Masuk untuk mempelajari skakmat ini ›',
}

const ja: CourseMessages = {
  openingHeroTitle: '定跡を暗記するのではなく、理解する', openingHeroCopy: 'よく指される12のオープニング。各レッスンで両者の狙いと典型的な計画を説明し、本手順を盤上で実際に指し、よくある罠やミスを1〜2個紹介します。オープニング名は対局の振り返りで表示される名前と同じです。', ideasEyebrow: '考え方', plansTitle: '典型的な計画', mainLineEyebrow: '本手順', mainLineTitle: '本手順を指してみる', playLineHint: '両者の手をすべて盤上で指すか、「次へ」を押してください。', notTheLine: '{move} は合法手ですが、本手順はここで別の手を指します。もう一度試すか、「次へ」を押してください。', nextMove: '次へ', lineStart: '初期局面', lineComplete: '本手順を指し終えました：{name}', trapsEyebrow: '罠とよくあるミス', trapsTitle: '相手のミスをとがめられますか？', findRefutation: '{side}が {move} と指しました。これをとがめる手を探してください。', notRefutation: '{move} はここでのとがめ方ではありません。もう一度考えてみましょう。', alsoRefutes: '{move} でも構いません。レッスンは {main} で続けます。', betterWas: '代わりに指すべき手：{move}', outcomeMate: 'チェックメイト。', outcomeMaterial: '駒得になります。', outcomeRegain: 'ポーンは取り返され、取った得はなくなりました。', outcomeCastling: 'ミスをした側はキャスリングできなくなりました。', outcomeTrapped: '駒が閉じ込められ、ポーンと引き換えに手放すしかありません。', classicLink: 'このオープニングの名局を見る →', learnThisOpening: 'このオープニングを学ぶ ›', openingSources: 'オープニング名と ECO コードは lichess-org/chess-openings（CC0）によるもので、対局の振り返りでオープニング名を表示するデータと同じです。レッスンのすべての手はサイトの指し手生成器で確認しています。',
  hubSources: 'レッスン本文はこのサイトのために書き下ろしたものです。局面はコース用に作成したものか、パブリックドメインの歴史的対局の棋譜で、すべての手をサイトのルールエンジンで確認しています。',
  patternHeading: '見分け方', drillEyebrow: '一手ずつ', drillTitle: '攻める側の手をすべて見つける',
  transferTitle: 'この局面でも「{name}」に気づけますか？', transferIntro: '選択肢を見る前に、まず自分で最初の一手を探してください。', solution: '正解手順：{line}', defenseTitle: '守る側の避け方',
  sourceConstructed: 'このレッスンのために作成した局面', sourceHistorical: '歴史的な対局（パブリックドメインの棋譜）',
  reviewTitle: '今日理解して、明日も自力で解けるように', reviewIntro: 'レッスンを読み返さずに、記憶だけで次の問いに答えてください：',
  reviewAllDone: '今回の復習はすべて完了しました。進み具合はアカウントと同期されます。', reviewSynced: '進み具合はアカウントと同期されます。オフラインでも続けられ、再接続すると統合されます。',
  hubEyebrow: 'ルールから自分の対局の振り返りまで', hubTitle: 'チェス学習ロードマップ',
  hubIntro: 'ロードマップは8段階です。公開中のレッスンは盤上で練習でき、局面と手はすべて自動テストでこのサイトの指し手生成器が確認しています。残りの段階は執筆中で、確認が済みしだい公開します。レッスン本文は英語です。',
  stages: '段階', lessonsOpen: '公開中のレッスン', stagesOpen: '公開中の段階',
  comingSoon: '近日公開', plannedTopics: '予定している内容', enterLessons: '{count}レッスンを始める →',
  soonNote: 'この段階は執筆中です。すべての局面の確認が済んでから公開します。',
  hubSourcesTitle: '教材について',
  allCourses: '← 学習ロードマップ', stageN: '第{n}段階', lessonN: 'レッスン{n}', chooseLesson: 'レッスンを選ぶ', contents: 'レッスン一覧',
  lessonsCount: '{n}レッスン', prevLesson: '前のレッスン', nextLesson: '次のレッスン',
  white: '白', black: '黒', toMove: '{side}の手番',
  keyPoints: '覚えておくこと', quizEyebrow: '理解度チェック', openInAnalysis: '検討で開く →',
  practiceEyebrow: '盤上で練習', practiceHint: '盤上で指してください。駒をタップしてから、行き先のマスをタップします。',
  practiceCorrect: '正解です。', practiceWrong: '{move} は合法手ですが、この問題の答えではありません。もう一度考えてみましょう。', resetPosition: 'やり直す',
  rulingLabel: 'ルールの問題', rulingReveal: '先に答えを決めてから解説を見る',
  findMove: '{side}の手番：次の一手を探す', replyPlayed: '{side}の応手：{move}', continueLine: '次へ →', prevStep: '戻る', showAnswer: '答えを見る', restartLine: '最初から',
  correct: '正解：{move}', alsoCorrect: '{move} でも同じ手数でメイトできるので正解です。レッスンは {main} で続けます。', wrongMove: '{move} ではそこまで早くメイトできません。もう一度。',
  lineDone: 'チェックメイト。', boardOrButtons: '盤上で指すか、下の選択肢から選んでください。',
  transferEyebrow: '別の局面', transferReveal: '手が決まったので選択肢を見る',
  reviewEyebrow: '間隔をあけた復習', reviewLoading: '学習状況を読み込み中…', reviewToday: '今日終えた', reviewNextDay: '明日復習', reviewWeek: '1週間後に復習',
  reviewSchedule: 'レッスンを終えて復習を予定する', reviewReadyHint: '理解度チェックに正解すると復習を予定できます',
  soonTitle: 'この段階は近日公開です', soonBody: 'この段階をチェス用に書き直しています。すべての局面を指し手生成器で確認してから公開します。それまでは公開中の段階から始めてください。',
  learnThisMate: 'このメイトを学ぶ ›',
  signInToLearnMate: 'ログインしてこのメイトを学ぶ ›',
}

const ko: CourseMessages = {
  openingHeroTitle: '오프닝을 외우지 말고 이해하기', openingHeroCopy: '자주 두는 오프닝 12가지. 각 레슨은 양쪽의 생각과 전형적인 계획을 설명하고, 메인 라인을 보드에서 직접 두게 하며, 가장 흔한 함정이나 실수를 한두 개 보여 줍니다. 오프닝 이름은 대국을 복기할 때 표시되는 이름과 같습니다.', ideasEyebrow: '핵심 아이디어', plansTitle: '전형적인 계획', mainLineEyebrow: '메인 라인', mainLineTitle: '메인 라인 직접 두기', playLineHint: '양쪽의 모든 수를 보드에서 두거나 다음을 누르세요.', notTheLine: '{move}는 합법적인 수지만 메인 라인은 여기서 다른 수로 이어집니다. 다시 해 보거나 다음을 누르세요.', nextMove: '다음', lineStart: '시작 포지션', lineComplete: '메인 라인 완료: {name}', trapsEyebrow: '함정과 흔한 실수', trapsTitle: '상대의 실수를 응징할 수 있나요?', findRefutation: '{side}이(가) 방금 {move}를 두었습니다. 이를 응징하는 수를 찾으세요.', notRefutation: '{move}는 여기서 응징하는 수가 아닙니다. 다시 생각해 보세요.', alsoRefutes: '{move}도 됩니다. 레슨은 {main}(으)로 이어집니다.', betterWas: '대신 두어야 할 수: {move}', outcomeMate: '체크메이트.', outcomeMaterial: '기물 이득을 얻습니다.', outcomeRegain: '폰을 되찾았습니다. 잡은 이득이 사라졌습니다.', outcomeCastling: '실수한 쪽은 캐슬링할 권리를 잃었습니다.', outcomeTrapped: '기물이 갇혀서 폰 몇 개와 바꾸는 수밖에 없습니다.', classicLink: '이 오프닝의 명국 보기 →', learnThisOpening: '이 오프닝 배우기 ›', openingSources: '오프닝 이름과 ECO 코드는 lichess-org/chess-openings(CC0)에서 가져왔으며, 대국을 복기할 때 오프닝 이름을 표시하는 데이터와 같습니다. 레슨의 모든 수는 사이트의 수 생성기로 확인합니다.',
  hubSources: '레슨 본문은 이 사이트를 위해 직접 썼습니다. 포지션은 강좌용으로 만든 것이거나 퍼블릭 도메인인 역사적 대국의 기보이며, 모든 수는 사이트의 규칙 엔진으로 확인합니다.',
  patternHeading: '알아보는 법', drillEyebrow: '한 수씩', drillTitle: '공격하는 쪽의 수를 모두 찾으세요',
  transferTitle: '이 포지션에서도 {name}을(를) 알아볼 수 있나요?', transferIntro: '선택지를 보기 전에 첫 수를 직접 찾아보세요.', solution: '전체 풀이: {line}', defenseTitle: '수비 측이 피하는 방법',
  sourceConstructed: '이 레슨을 위해 만든 포지션', sourceHistorical: '역사적 대국(퍼블릭 도메인 기보)',
  reviewTitle: '오늘 이해하고, 내일도 혼자 풀 수 있게', reviewIntro: '레슨을 다시 읽지 말고 기억만으로 해 보세요:',
  reviewAllDone: '이번 복습을 모두 마쳤습니다. 진도는 계정과 동기화됩니다.', reviewSynced: '진도는 계정과 동기화됩니다. 오프라인에서도 계속할 수 있고, 다시 연결되면 합쳐집니다.',
  hubEyebrow: '규칙부터 내 대국 복기까지', hubTitle: '체스 학습 경로',
  hubIntro: '학습 경로는 8단계입니다. 공개된 레슨은 모두 보드에서 연습하며, 모든 포지션과 수는 이 사이트의 수 생성기가 자동 테스트로 확인합니다. 나머지 단계는 작성 중이며 검토를 통과하면 공개됩니다. 레슨 본문은 영어입니다.',
  stages: '단계', lessonsOpen: '공개된 레슨', stagesOpen: '공개된 단계',
  comingSoon: '공개 예정', plannedTopics: '예정된 내용', enterLessons: '레슨 {count}개 시작 →',
  soonNote: '이 단계는 작성 중입니다. 모든 포지션을 확인한 뒤 공개됩니다.',
  hubSourcesTitle: '자료에 대하여',
  allCourses: '← 학습 경로', stageN: '{n}단계', lessonN: '레슨 {n}', chooseLesson: '레슨 선택', contents: '레슨 목록',
  lessonsCount: '레슨 {n}개', prevLesson: '이전 레슨', nextLesson: '다음 레슨',
  white: '백', black: '흑', toMove: '{side} 차례',
  keyPoints: '기억할 점', quizEyebrow: '확인 문제', openInAnalysis: '분석에서 열기 →',
  practiceEyebrow: '보드에서 연습', practiceHint: '보드에서 직접 두세요. 기물을 누른 다음 도착 칸을 누릅니다.',
  practiceCorrect: '정답입니다.', practiceWrong: '{move}는 합법적인 수지만 이 문제의 답은 아닙니다. 다시 생각해 보세요.', resetPosition: '다시 시작',
  rulingLabel: '규칙 문제', rulingReveal: '먼저 답을 정한 뒤 해설 보기',
  findMove: '{side} 차례: 다음 수를 찾으세요', replyPlayed: '{side}의 응수: {move}', continueLine: '계속 →', prevStep: '이전', showAnswer: '답 보기', restartLine: '처음부터',
  correct: '정답: {move}', alsoCorrect: '{move}도 같은 수 만에 메이트하므로 정답입니다. 레슨은 {main}(으)로 이어집니다.', wrongMove: '{move}로는 그만큼 빨리 메이트할 수 없습니다. 다시 해 보세요.',
  lineDone: '체크메이트.', boardOrButtons: '보드에서 두거나 아래 선택지 중 하나를 고르세요.',
  transferEyebrow: '새로운 포지션', transferReveal: '수를 정했으니 선택지 보기',
  reviewEyebrow: '간격 복습', reviewLoading: '학습 진도를 불러오는 중…', reviewToday: '오늘 완료', reviewNextDay: '내일 복습', reviewWeek: '일주일 뒤 복습',
  reviewSchedule: '레슨을 마치고 복습 예약하기', reviewReadyHint: '확인 문제를 맞히면 복습을 예약할 수 있습니다',
  soonTitle: '이 단계는 곧 공개됩니다', soonBody: '이 단계를 체스에 맞게 다시 쓰고 있습니다. 모든 포지션을 수 생성기로 확인한 뒤 공개합니다. 그동안 이미 공개된 단계부터 시작해 보세요.',
  learnThisMate: '이 메이트 배우기 ›',
  signInToLearnMate: '로그인하고 이 메이트 배우기 ›',
}

const messages: Record<Locale, CourseMessages> = { 'zh-CN': zh, en, es, fr, de, id, ja, ko }

export function courseMessages(locale: Locale): CourseMessages {
  return messages[locale] ?? en
}

/** Lesson prose: Chinese for zh-CN, English for every other locale. */
export function pick(text: Bilingual, locale: Locale): string {
  return locale === 'zh-CN' ? text.zh : text.en
}

/** Fill `{name}` placeholders. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

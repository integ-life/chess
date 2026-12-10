declare const __APP_VERSION__: string
declare const __BUILD_TIME__: string

export interface ChangelogText {
  title: string
  changes: string[]
}

/**
 * `title` and `changes` are English and serve every locale without its own text; `zh` is the Simplified
 * Chinese text. Entries older than the chess baseline are kept as history but not shown (see changelogView.ts).
 */
export interface ChangelogEntry extends ChangelogText {
  version: string
  date: string
  zh?: ChangelogText
}

export const appBuild = {
  version: __APP_VERSION__,
  buildTime: __BUILD_TIME__,
}

export const changelog: ChangelogEntry[] = [
  { version: "2026.12.10-family-shell-080", date: "2026-12-10", title: "One top bar across Integ.Life", changes: ["The logo with a small arrow switches between Integ.Life apps, and now lists every one of them (Knowledge Graph, toys and more).", "Signed in, your avatar opens one menu with language, board theme and log out; signed out, the bar shows language, board theme and Sign in.", "The avatar menu also links to Notification settings, where you choose how Integ.Life apps notify you."], zh: { title: "统一的顶栏", changes: ["左上角带小箭头的图标可以切换 Integ.Life 的各个应用，现在列出了全部应用（知识图谱、解压玩具等）。", "登录后，点头像打开菜单，里面有语言、棋盘主题和退出；未登录时，顶栏显示语言、棋盘主题和登录。", "头像菜单里还有「通知设置」，可以统一设置各个 Integ.Life 应用如何通知你。"] } },
  { version: "2026.12.10-familybar-070", date: "2026-12-10", title: "Family navigation", changes: ["On phones the top bar is now 48px tall, leaving more room for the board."], zh: { title: "产品导航", changes: ["手机上顶栏缩到 48px，给棋盘留出更多空间。"] } },
  { version: "2026.12.10-wordmark-065", date: "2026-12-10", title: "Family navigation", changes: ["The logo at the top left opens the product switcher; the \"Chess\" name next to it takes you to the Chess home page."], zh: { title: "产品导航", changes: ["左上角的图标打开产品切换器；旁边的 “Chess” 名称回到 Chess 首页。"] } },
  { version: "2026.12.10-things-064", date: "2026-12-10", title: "Family navigation", changes: ["Remove the paused Things app from the shared product switcher (now 9 products)."], zh: { title: "产品导航", changes: ["共享产品切换器移除已暂停的 Things（现为 9 个产品）。"] } },
  { version: "2026.12.10-family-063", date: "2026-12-10", title: "Family navigation", changes: ["Remove the paused Family Daily app and the retired Investment page from the shared product switcher (now 10 products)."], zh: { title: "产品导航", changes: ["共享产品切换器移除已暂停的 Family Daily 和已下线的 Investment 页面（现为 10 个产品）。"] } },
  { version: "2026.12.09-on-device-engine", date: "2026-12-09", title: "The computer now thinks on your device", changes: ["Games against the computer on Play, and the guest board at /play/, are played by Stockfish 19 running on your own phone or computer. Nothing is sent to our server, so a game works with a weak connection or none at all once the site has been opened once.", "All ten levels work offline. Level 1 is a gentle start that a beginner can beat; level 10 plays at full strength and answers in about 2 seconds. The guest board plays at level 2, about as strong as the old easy bot.", "A small \"On-device engine\" label shows when it is the device that plays. The first game downloads the engine (about 1.9 MB) once and shows progress if that takes more than a second.", "If your device cannot run it, the server engine plays instead, and offline the built-in easy bot takes over; a short note says so.", "Analysis also uses the on-device engine when you are offline or the server does not answer within a few seconds.", "Online and rated games still use the server engine.", "Stockfish is free software under the GPLv3; the game setup and the guest board link to its source code and licence.", "The front page and /play/ now say so too: the guest board plays Stockfish in your browser at a beginner level and works offline after your first visit; signing in unlocks all ten levels, and rated games are played on our server."], zh: { title: "电脑在你的设备上思考", changes: ["对战页的人机对局和 /play/ 访客棋盘，改由在你自己的手机或电脑上运行的 Stockfish 19 下棋，不会把棋局发到服务器；打开过一次网站之后，网络差甚至完全离线也能下。", "十个难度离线都能用：1 级很温和，初学者也能赢；10 级全力计算，约 2 秒出着。访客棋盘使用 2 级，强度和原来的简单电脑差不多。", "由本机计算时，会显示一个小小的“本机引擎”标签。第一次对局会下载一次引擎（约 1.9 MB），超过一秒时显示进度。", "如果设备无法运行本机引擎，改由服务器引擎下棋；离线时由内置的简单电脑接手，并有一句说明。", "推演页在离线或服务器几秒内没有响应时，也会改用本机引擎分析。", "在线对局和计分对局仍使用服务器引擎。", "Stockfish 是 GPLv3 授权的自由软件；开局设置和访客棋盘上都有它的源代码和许可证链接。", "首页和 /play/ 的说明也已更新：访客棋盘的电脑是在浏览器里以入门难度运行的 Stockfish，打开过一次后离线也能下；登录后可以用全部十个难度，计分对局在我们的服务器上进行。"] } },
  { version: "2026.12.09-epic-moments", date: "2026-12-09", title: "Winning and losing look and sound the part", changes: ["Winning by checkmate is now a full-screen moment: the lights go down, a spotlight finds the king, a gold beam strikes from the mating piece, the king falls over, a gold CHECKMATE title lands letter by letter on a black glass band and foil confetti bursts from both sides, with brass, timpani and an announcer calling \"Checkmate!\".", "A named mate (back-rank, smothered, Anastasia's and the rest) puts its name in the title and the announcer calls it out. With the interface in Chinese, a plain mate is announced in Chinese.", "Losing is a different, quiet scene: the colour drains, one cold spotlight stays on your king, he cracks and goes over in slow motion under a pale CHECKMATE, and the result card offers Play again first.", "Stalemate, resignation, timeouts and draws have shorter scenes of their own, with a silver title for draws. After any checkmate or resignation the king stays lying on its side on the board.", "Tap anywhere to skip. In game review a single step onto the last move plays a short version once. With reduced motion the finished picture fades in and out without movement, and the sound switch under the board mutes it all.", "Slower phones get a lighter version automatically."], zh: { title: "赢棋和输棋都有了像样的场面", changes: ["将死获胜时会出现全屏的终局时刻：灯光暗下，一束追光照住对方的王，一道金光从将死的棋子射向王，王应声倒下，金色的 CHECKMATE 一个字母一个字母地落在黑色玻璃横幅上，两侧喷出金箔彩带，配有铜管、定音鼓和一声播报 “Checkmate!”。", "有名字的杀法（底线杀、闷杀、阿纳斯塔西亚杀等）会把杀法名写进标题并由播报员念出；中文界面下普通将死播报“将死！”。", "输棋是另一种安静的场面：画面褪色，一束冷光留在你的王上，王裂开、慢慢倒下，标题是淡色的 CHECKMATE；结果卡片的第一个按钮改为“再来一局”。", "逼和、认输、超时和和棋各有更短的场面，和棋用银色标题。将死或认输之后，王会一直躺在棋盘上。", "点任意位置可以跳过。复盘时一步走到最后一着，会播放一次简短版本。开启“减少动态效果”时，只淡入淡出最终画面，没有任何运动；棋盘下方的音效开关可以关掉全部声音。", "较慢的手机会自动使用简化版本。"] } },
  { version: "2026.12.09-blunder-warning", date: "2026-12-09", title: "A quiet note when a move is an obvious blunder", changes: ["In games against the computer and two-player games, a short note under the board tells you when your move lets the opponent mate in one or take a piece for free, for example \"Careful: Black can take your knight with dxe5\", with a one-tap Undo that works even while the computer is thinking. One note per move at most; turn it off in the game setup. It runs on your device only and never in online games.", "The engine score is no longer shown during a game."], zh: { title: "走出明显失误时轻轻提醒一句", changes: ["和电脑对局或双人对局时，如果这步会让对方一步将死，或白白丢掉一个子，棋盘下方会出现一句提醒，例如“这步之后对方可以 dxe5 吃掉你的马”，点“悔棋”一键退回（电脑还在想也能悔）。每步最多一条，可在开局设置里关掉；只在本机计算，在线对局不提醒。", "对局中不再显示引擎评估分数。"] } },
  { version: "2026.12.09-move-sounds", date: "2026-12-09", title: "Moves you can hear and feel", changes: ["Every move in a game (yours, the bot's and an online opponent's) now sounds like a felted wooden piece set on the board, landing exactly when the piece finishes sliding. Captures are firmer and a check adds a small bell; repeated moves rotate between slightly different takes.", "A new game starts with the sound of pieces set out on the board and ends with a chess clock press; tapping a square your piece cannot reach gives a soft knock.", "On Android phones a move gives a short buzz, a capture a slightly longer one and a check two pulses; no vibration when the system asks for reduced motion.", "A Sound on / off switch under the board controls both sound and vibration; it is on by default and remembered. The guest board at /play/ has it too."], zh: { title: "落子有声，也有手感", changes: ["对局里每一步（自己、电脑和在线对手）落子都有毡底木棋子放到棋盘上的声音，和棋子滑到落点的那一刻同步；吃子更扎实，将军多一声细铃；连续走子会换着用几种略有不同的声音。", "新对局开始时有摆棋声，结束时按一下棋钟；点到棋子走不到的格子会有一声轻轻的闷响。", "安卓手机落子轻振一下、吃子稍长、将军振两下；系统开了“减少动态效果”时不振动。", "棋盘下方新增“音效开 / 关”开关（同时管声音和振动），默认开启，选择会记住；/play/ 访客棋盘也有。"] } },
  { version: "2026.12.09-mate-lessons", date: "2026-12-09", title: "A lesson for every named checkmate", changes: ["Basic checkmates has six new lessons (16 in all): the Opera mate from Morphy's 1858 game, Morphy's and Pillsbury's mates, the hook mate, Damiano's and Lolli's mates, the epaulette mate, and the dovetail and swallow's tail mates. Each has you find the mating moves, explains the tempting wrong ones, and ends with a new position to solve.", "Every named mate at the end of a game now links to its lesson. If you are not signed in, the link takes you through sign-in and then straight to the lesson."], zh: { title: "每一种有名字的杀法都有对应的课", changes: ["“基本杀法”新增六课（共 16 课）：莫菲 1858 年对局里的歌剧院杀、莫菲杀与皮尔斯伯里杀、钩形杀、达米亚诺杀与洛利杀、肩章杀、鸽尾杀与燕尾杀。每课都要你自己找出将死的着法，讲清看起来诱人的错着，最后用一个新局面检验。", "对局以有名字的杀法结束时，结果卡片上的杀法都能点进对应的课；没有登录时，链接会先带你登录，再直接打开这一课。"] } },
  { version: "2026.12.09-resume-games", date: "2026-12-09", title: "Interrupted games can be continued", changes: ["A game against the computer survives a reload, a closed tab or a sleeping phone: Play offers \"Continue your game vs Stockfish level N · move N\" with Continue and Abandon, and leaving never counts as a loss.", "In online games against a person a dropped connection no longer ends the game. Your opponent sees \"Opponent disconnected — waiting…\" with a countdown; only after about 1 minute 45 seconds away can they claim the win, and coming back before that continues the same game with the same board and clocks.", "In online games against the computer your clock stops shortly after you leave the board and restarts when you return; such a game is never called off before your first move.", "A strip under the header shows \"Game in progress\" on every other page, with a Return button that takes you straight back to the board.", "A server restart never ends or aborts a game."], zh: { title: "被打断的对局可以继续", changes: ["和电脑的对局在刷新页面、关掉标签页或手机休眠后不会丢失：对战页会提示“继续你和 Stockfish N 级的对局 · 第 N 回合”，可以继续或放弃，离开不会被判负。", "和真人在线对局时，断线不再直接结束对局。对手会看到“对手已断线，正在等待…”和倒计时；你离开约 1 分 45 秒后对手才能申请判胜，在此之前回来就能接着下同一局，棋盘和棋钟都不变。", "和电脑的在线对局里，你离开棋盘后不久棋钟就会暂停，回来再继续；走第一步之前这样的对局也不会被取消。", "在其他页面，顶栏下方会显示“对局进行中”，点“回到对局”直接回到棋盘。", "服务器重启不会结束或取消任何对局。"] } },
  { version: "2026.12.09-opening-course", date: "2026-12-09", title: "Opening course: twelve chess openings", changes: ["The Openings stage of the Courses page is open with 12 lessons: the Italian Game, Ruy Lopez, Petrov, Philidor, King's Gambit, Sicilian, French, Caro-Kann, Scandinavian, Queen's Gambit Declined, Slav with the Queen's Gambit Accepted, and the King's Indian. It replaces a page that did not open.", "Each lesson explains the opening's ideas and the typical plans for both sides, lets you play the main line on the board move by move with a note on every move, and shows one or two common traps where you find the move that punishes the mistake.", "Lesson openings carry the same names and ECO codes as the opening chip in game review, and the expanded chip in Review and Analysis links to the lesson for that opening."], zh: { title: "开局课程：十二种国际象棋开局", changes: ["学习路线的“开局”阶段开放，共 12 课：意大利开局、西班牙开局、俄罗斯防御、菲利多尔防御、王翼弃兵、西西里防御、法兰西防御、卡罗-康恩防御、斯堪的纳维亚防御、后翼弃兵拒绝、斯拉夫防御与后翼弃兵接受、古印度防御。原来的页面打不开，现已替换。", "每课讲解开局的想法和双方的典型计划，在棋盘上逐步走出主线并附每一步的说明，再给出一两个常见陷阱，由你找出惩罚错误的一步。", "课程中的开局名称和 ECO 编号与复盘时的开局标签一致；在复盘和推演页展开开局标签，可以直接进入对应的课程。"] } },
  { version: "2026.12.09-review-analysis", date: "2026-12-09", title: "Game review and Analysis in your language", changes: ["Game review and Analysis are fully translated, and White is always called White.", "The Analysis move tree uses standard notation with move numbers (1. e4 e5 2. Nf3, 2… Nc6 after a side line, e8=Q+ for a promotion) instead of raw square codes.", "The engine shows \"Analysing…\" and then the depth while it thinks; the score is from White's side, with mates as #3 or #-2, and a light bar for White.", "A game or analysis that cannot be found or read now shows a clear message with a blank board, instead of leaving the previous analysis on screen; review shows who played White and Black and counts full moves.", "In Chinese the opening chip shows the Chinese opening name alone; the full English variation name is in the card that opens when you tap it."], zh: { title: "复盘和推演页面跟随界面语言", changes: ["复盘和推演页面已全部翻译，白方始终称为白方。", "推演页的着法树改用标准记谱并带回合数（1. e4 e5 2. Nf3，旁支之后写作 2… Nc6，升变写作 e8=Q+），不再显示原始的格子代码。", "引擎计算时先显示“分析中…”，再显示搜索深度；评分以白方视角计，将杀写作 #3 或 #-2，评分条中白方部分为浅色。", "找不到或无法读取的棋谱和推演，现在会显示清楚的提示并给出空白棋盘，不再把上一个推演留在屏幕上；复盘页会显示执白、执黑的双方，并按完整回合计数。", "中文界面下，开局标签只显示中文开局名；完整的英文变例名在点开标签后的卡片里。"] } },
  { version: "2026.12.09-online-clock", date: "2026-12-09", title: "Online clocks start at the first move, quicker strongest bot", changes: ["In friend rooms and online games the clocks start when White makes the first move, not when the opponent arrives. A game in which White has not moved within two minutes is called off and not saved.", "Stockfish at levels 9 and 10 now answers in about 1.5 and 2 seconds instead of 2.5 and 4.", "The computer opponent is saved as Stockfish with its level, so saved games name it in your language; new online games are titled with their date."], zh: { title: "在线棋钟从第一步开始，最强电脑出着更快", changes: ["好友房和在线对局的棋钟在白方走出第一步时才开始计时，而不是对手进入时。白方两分钟内没有走第一步的对局会被取消，也不会保存。", "9 级和 10 级的 Stockfish 现在约 1.5 秒和 2 秒出着，原来是 2.5 秒和 4 秒。", "电脑对手以 Stockfish 加等级保存，存档中的对手名称会按你的界面语言显示；新的在线对局以日期作为标题。"] } },
  { version: "2026.12.09-classic-games", date: "2026-12-09", title: "Library: 31 classic chess games", changes: ["The Resources tab in the Library now holds 31 famous games from 1750 to 1930 (the Opera Game, the Immortal Game, Lasker–Thomas and more), each with a short commentary of our own, plus two annotated opening lines; it replaces a list that did not open.", "Opening a game shows it in Analysis with notes on the key moves and the opening name, which follows the move you select.", "If a game or analysis cannot be opened, Analysis now shows an empty board with a message instead of the previous analysis.", "Saved games in the Library show full moves (a 4-move game says 4 moves) and titles in your language."], zh: { title: "棋谱库：31 盘经典名局", changes: ["棋谱库的“资源”页现在收录 1750 至 1930 年的 31 盘著名对局（歌剧院之局、不朽之局、拉斯克对托马斯等），每局都有我们自己写的简短讲解，另有两条带批注的开局学习线；原来那份打不开的列表已被替换。", "打开一盘棋会进入推演页，关键着法带批注，并显示开局名称，开局名会随所选的着法变化。", "如果某盘棋或某个推演无法打开，推演页会显示空白棋盘和提示，不再残留上一次的推演。", "棋谱库里保存的对局按完整回合计数（4 个回合的棋显示 4 回合），标题也跟随界面语言。"] } },
  { version: "2026.12.09-courses-chess", date: "2026-12-09", title: "Chess courses: rules and basic checkmates", changes: ["The Courses page is a chess learning path with eight stages. Rules and notation (8 lessons) and Basic checkmates (10 lessons) are open; the other stages say Coming soon and list what they will cover, and the lesson count shows only lessons you can open.", "Rules and notation teaches the board, how every piece moves, pawns (en passant and promotion), castling, check, checkmate and stalemate, draws, notation and piece values, each with a move to play on the board.", "Basic checkmates covers king and queen, king and rook, the two-rook ladder, back-rank, Scholar's and Fool's mates, smothered, Arabian, Anastasia's, Boden's and Légal's mates: you find every attacking move on the board or from three choices, then spot the same idea in a new position.", "After a game ends in a named mate, signed-in players get a Learn this mate link to the matching lesson.", "Course pages read in your interface language (lesson text in Chinese or English)."], zh: { title: "国际象棋课程：规则与基本杀法", changes: ["课程页改为八个阶段的国际象棋学习路线。“规则与记谱”（8 课）和“基本杀法”（10 课）已开放；其余阶段标为“即将推出”并列出计划内容，课程数只统计能打开的课。", "“规则与记谱”讲棋盘、每个棋子的走法、兵（吃过路兵和升变）、王车易位、将军、将死与逼和、和棋、记谱和子力价值，每课都要在棋盘上走一步练习。", "“基本杀法”包括王后杀、王车杀、双车杀、底线杀、四步杀与二步杀、闷杀、阿拉伯杀、安娜斯塔西娅杀、博登杀和莱加尔杀：在棋盘上或从三个选项中找出进攻方的每一步，再在新局面里认出同样的杀法。", "对局以有名字的杀法结束时，已登录的玩家可以点“学习这个杀法”进入对应的课。", "课程页跟随界面语言（课文为中文或英文）。"] } },
  { version: "2026.12.09-promotion-draws", date: "2026-12-09", title: "Choose your promotion piece; repetition and other draws end the game", changes: ["When a pawn reaches the last row, a small picker opens on that square: tap the square again for a queen, or pick a rook, bishop or knight. It works on phones, in online games and on the guest board at /play/. Tap elsewhere or press Esc to take the move back.", "Games against the computer and two-player games now end in a draw by threefold repetition, by the fifty-move rule, or when neither side has enough pieces left to checkmate. The result card shows a grey ½–½ and names the reason, and the game is saved as a draw. Undo reopens it.", "In online games against a person you can offer a draw next to Resign; your opponent sees Accept draw and Decline on the page. After a declined offer you can offer again once you have moved.", "An online game that White never started now says \"Game aborted\" and no longer offers a review of a game that was not saved."], zh: { title: "升变可以自己选；重复局面等和棋会结束对局", changes: ["兵走到底线时，那一格会弹出一个小选择框：再点一次那一格就变后，也可以选车、象或马。手机、在线对局和 /play/ 访客棋盘都能用。点别处或按 Esc 可以收回这步。", "人机对局和双人对局现在会自动判和：三次重复局面、五十回合规则，或者双方剩下的子都不够将死对方。结果卡显示灰色的 ½–½ 并写明原因，棋谱按和棋保存；悔棋可以重新打开对局。", "和真人在线对局时，“认输”旁边可以提和；对手会在页面上看到“同意和棋”和“拒绝”。提和被拒绝后，走一步才能再提。", "白方一直没走第一步而被取消的在线对局，现在显示“对局已取消”，不再提供复盘一局没有保存的棋。"] } },
  { version: "2026.12.09-play-usable", date: "2026-12-09", title: "Play page in your language, saving without duplicates", changes: ["The Play page speaks your language everywhere: friend-room waiting, matchmaking, resigning, the engine lines, the history list and notifications. White is always called White.", "Saving opens a small in-app sheet with a title and a Public switch that is off by default. Every game has exactly one entry in your history: saving again renames or shares it instead of adding a copy, and two-player games are saved automatically too.", "On phones the board shows as soon as you open Play (your first move starts the game), and during a game Undo and the move list sit right under the board while the setup folds into a New game button.", "Time controls now appear only under Play online, because local games have no clock.", "Offline you can still play the computer: an easy built-in bot takes over, also when the connection drops mid-game.", "A strip above the board shows the opponent and a steady thinking indicator; history counts full moves."], zh: { title: "对战页跟随界面语言，保存不再重复", changes: ["对战页全部跟随界面语言：好友房等待、在线匹配、认输、引擎信息、历史列表和通知。白方始终叫白方。", "保存改为页内面板：标题加一个默认关闭的“公开”开关。每局在历史里只有一条：再次保存是改名或公开，不再新增副本；双人对局也会自动保存。", "手机上打开对战就能看到棋盘（直接走第一步即开局）；对局中悔棋和着法紧贴棋盘，开局设置收成一个“新对局”按钮。", "用时设置只出现在“在线对局”里，因为本地对局没有棋钟。", "离线也能和电脑下：由内置的简单电脑接手，对局中断网时也会自动接上。", "棋盘上方显示对手和稳定的思考提示；历史按回合计数。"] } },
  { version: "2026.12.09-friendly-errors", date: "2026-12-09", title: "Friendly error pages and a tidier phone header", changes: ["A page that fails to load now shows a short explanation with Reload and Back to the library, in your language, instead of a raw error screen; unknown addresses show \"Page not found\".", "On phones the navigation stays on one row and the update notice is shorter, so the board starts higher on the screen.", "The app name, install name and course title say chess in every language; the version history is shown in Chinese and English.", "In the Quantum Neon theme Black's pieces are violet instead of red, and board coordinates are readable in every theme."], zh: { title: "友好的错误页，手机顶栏更紧凑", changes: ["页面加载失败时，会用你的界面语言说明情况，并提供“重新加载”和“回到棋谱库”，不再出现原始报错页；不存在的地址显示“找不到这个页面”。", "手机上导航保持一行，更新提示更短，棋盘离屏幕顶部更近。", "应用名、安装后的名称和课程标题在所有语言里都是国际象棋；版本历史提供中文和英文。", "“量子霓虹”主题里黑方棋子改为紫色，不再是红色；各主题下的棋盘坐标都清晰可读。"] } },
  { version: "2026.12.09-mate-moment", date: "2026-12-09", title: "Checkmate moment, named mates and opening names", changes: ["Moves now slide on the board, captured pieces fade out and a check flashes the king's square, in play, online games, the guest board and game review (instant with reduced motion).", "A real checkmate is marked like a scoresheet: a # is penned on the mated king, a CHECKMATE plate appears and a result card under the board circles 1–0 or 0–1, with separate wording for the winner, the loser and onlookers. Resignation tips the king over, a timeout says the flag fell, and stalemate shows a grey ½–½ draw.", "When the mate is a well-known pattern (back-rank, smothered, Anastasia's, Légal's and more), lines and crossed-out escape squares show how it works, with the pattern's name, a one-line explanation and a Replay button.", "The move list shows the opening by its book name as the game goes on; in review it shows where the game left book and, at that move, the usual book moves in standard notation."], zh: { title: "将杀时刻、杀法名称与开局名", changes: ["在对战、在线对局、访客棋盘和复盘中，棋子会滑动到位，被吃的棋子淡出，将军时王所在格闪烁（系统开启“减少动态效果”时直接到位）。", "真正的将杀会像记录纸一样标出：被将死的王上画一个 #，出现“将杀”标牌，棋盘下的结果卡圈出 1–0 或 0–1，胜方、负方和旁观者看到的文字各不相同。认输时王会倒下，超时显示“超时判负”，逼和显示灰色的 ½–½ 和棋。", "如果这步杀是常见杀法（底线杀、闷杀、阿纳斯塔西亚杀、莱加尔杀等），会用连线和划掉的逃跑格说明原理，并显示杀法名称、一句话解释和“重播”按钮。", "着法列表会随对局显示开局的标准名称；复盘时会标出在哪一步脱离开局谱，并在那一步用标准记谱列出常见的谱着。"] } },
  { version: "2026.12.09-stalemate-draw", date: "2026-12-09", title: "Stalemate is a draw", changes: ["Stalemate now shows and saves as a draw (1/2-1/2) in bot, friend and online games instead of a win; online stalemates are also recorded as draws on the server.", "\"Checkmate\" appears only when the final position really is checkmate; a finished game with an unrecognized end reason shows \"Game over\"."], zh: { title: "逼和判为和棋", changes: ["人机、好友和在线对局中，逼和现在显示并保存为和棋（1/2-1/2），不再算作胜局；在线对局的逼和在服务器上也记为和棋。", "只有最终局面确实是将杀时才显示“将杀”；结束原因无法识别的对局显示“对局结束”。"] } },
  { version: "2026.12.06-family-061", date: "2026-12-06", title: "Family navigation", changes: ["Remove the retired Context app from the shared product switcher (now 12 products)."], zh: { title: "产品导航", changes: ["共享产品切换器移除已下线的 Context 应用（现为 12 个产品）。"] } },
  { version: "2026.12.02-public-pages", date: "2026-12-02", title: "Public puzzles and guest board", changes: ["Visitors without an account can solve five mate-in-one puzzles on the front page and play a full game at /play/ against an easy bot or with a friend on one screen.", "The front page and /play/ now have their own readable text, titles and descriptions; signing in still opens the full app."], zh: { title: "公开谜题和访客棋盘", changes: ["没有账号的访客可以在首页做五道一步杀谜题，也可以在 /play/ 和简单电脑或朋友同屏下完整的一局。", "首页和 /play/ 现在有自己的正文、标题和描述；登录后仍进入完整应用。"] } },
  { version: "2026.10.16-family-060", date: "2026-10-16", title: "Family navigation", changes: ["Show the product wordmark and all 13 products in the shared switcher."], zh: { title: "产品导航", changes: ["共享切换器显示产品字标和全部 13 个产品。"] } },
  { version: "2026.10.13-theme-translations", date: "2026-10-13", title: "Theme translations", changes: ["Show theme names and descriptions in the selected interface language."], zh: { title: "主题翻译", changes: ["主题名称和说明跟随所选界面语言显示。"] } },
  { version: "2026.10.12-chat-name", date: "2026-10-12", title: "Integ-Chat product name", changes: ["Use the official Integ-Chat name in the shared product switcher."], zh: { title: "Integ-Chat 产品名", changes: ["共享产品切换器使用正式名称 Integ-Chat。"] } },
  { version: "2026.10.12-page-title", date: "2026-10-12", title: "Recognizable page titles", changes: ["Keep the product name and Integ.Life brand in browser tabs across languages."], zh: { title: "更好认的页面标题", changes: ["各语言下浏览器标签页都保留产品名和 Integ.Life 品牌。"] } },
  { version: "2026.10.12-sharing", date: "2026-10-12", title: "Sharing previews", changes: ["Add a product summary and branded image for search and link sharing."], zh: { title: "分享预览", changes: ["为搜索和链接分享添加产品简介和品牌图片。"] } },
  { version: "2026.10.11-compact-navigation", date: "2026-10-11", title: "Compact navigation", changes: ["Use the product logo to switch apps and icon controls for language, board appearance and account. Keep descriptions in the product menu."], zh: { title: "紧凑导航", changes: ["用产品 Logo 切换应用，语言、棋盘外观和账号改用图标控件；产品菜单中保留说明。"] } },
  { version: "2026.10.11-shared-layout", date: "2026-10-11", title: "Shared Integ.Life navigation", changes: ["Add the family header and categorized app switcher with product logos and descriptions. Preserve board themes, course navigation, offline sync and game controls."], zh: { title: "统一的 Integ.Life 导航", changes: ["新增产品家族顶栏和分类应用切换器，带产品 Logo 和说明；棋盘主题、课程导航、离线同步和对局控制保持不变。"] } },
  { version: '2026.09.14-analytics', date: '2026-09-14', title: 'Private page analytics', changes: ['Add independent production page counts without game identifiers, URL parameters or player content.'], zh: { title: '隐私友好的访问统计', changes: ['新增独立的生产环境页面计数，不记录对局编号、网址参数或玩家内容。'] } },
  { version: '2026.09.08-pi-backend', date: '2026-09-08', title: 'Backend moved to a Raspberry Pi', changes: ['The chess API now runs on a home Raspberry Pi, reached through an encrypted tunnel to a service that listens only locally; the original GCE data is kept as a rollback backup.'], zh: { title: '后端迁移到 Raspberry Pi', changes: ['国际象棋 API 已迁移到家庭 Raspberry Pi，通过加密 Tunnel 访问仅监听本机的服务，并保留原 GCE 数据作为回滚备份。'] } },
  { version: '2026.09.07-direct-api', date: '2026-09-07', title: 'Faster service connection', changes: ['Pages connect directly to the dedicated API service, with fewer forwarding hops.'], zh: { title: '服务连接优化', changes: ['页面直接连接专用 API 服务，减少转发依赖。'] } },
  {
    version: '2026.08.16-auth-locale-handoff',
    date: '2026-08-16',
    title: 'Sign-in page follows the interface language',
    changes: [
      'When you go from chess to Integ.Life sign-in, the interface language you chose is passed to the sign-in service, so the sign-in page appears in Chinese, English, Spanish, French, German, Indonesian, Japanese or Korean instead of always in English.',
    ],
    zh: {
      title: '统一登录页跟随界面语言',
      changes: [
        '从国际象棋进入 Integ.Life 统一登录时，会把当前选择的界面语言安全传给认证服务；中文、英语、西班牙语、法语、德语、印尼语、日语和韩语登录页不再固定显示英文。',
      ],
    },
  },
  {
    version: '2026.08.10-login-routing-fix',
    date: '2026-08-10',
    title: 'Sign-in routing fixed',
    changes: [
      'Requests to chess.integ.life/api are now forwarded by a Cloudflare Worker to the dedicated chess backend instead of falling through to a GitHub Pages 404.',
      'The chess backend uses its own OAuth client, port 8102 and the chess-api.integ.life origin.',
    ],
    zh: {
      title: '修复统一登录入口路由',
      changes: [
        'chess.integ.life 的 /api 请求现在由 Cloudflare Worker 转发到独立国际象棋后端，不再落入 GitHub Pages 404。',
        '国际象棋后端使用独立 OAuth client、8102 端口与 chess-api.integ.life origin。',
      ],
    },
  },
  {
    version: '2026.08.10-international-chess-foundation',
    date: '2026-08-10',
    title: 'Chess launches as its own app',
    changes: [
      'chess.integ.life starts as a separate project, reusing the accounts, offline sync, games, analysis, library, course navigation, themes and installable app of an earlier Integ.Life board-game app.',
      'The board and rules are standard 8×8 chess, with castling, en passant, promotion, checkmate and stalemate, using standard FEN and UCI moves.',
      'The site runs at chess.integ.life, and the bot and analysis engine are Stockfish.',
    ],
    zh: {
      title: '国际象棋应用上线',
      changes: [
        'chess.integ.life 作为独立项目建立，沿用 Integ.Life 早前一款棋类应用的账号、离线同步、对局、推演、棋谱库、课程导航、主题和可安装应用功能。',
        '棋盘与规则为标准 8×8 国际象棋，支持王车易位、吃过路兵、升变、将死与逼和，并采用标准 FEN 和 UCI 着法。',
        '站点地址为 chess.integ.life，人机对战与分析引擎为 Stockfish。',
      ],
    },
  },
  {
    version: '2026.08.10-course-translations',
    date: '2026-08-10',
    title: '八种语言覆盖完整课程内容',
    changes: [
      '八阶段、86 节课程的标题、讲解、练习提示、答题反馈和复习文案现已随界面语言切换。',
      '翻译目录随前端静态发布，切换课程语言无需联网；棋谱着法、FEN、ICCS 与 canonical ID 保持原始数据不变。',
    ],
  },
  {
    version: '2026.08.10-legacy-domain-redirect',
    date: '2026-08-10',
    title: '旧象棋域名永久跳转到新站',
    changes: [
      '访问 xq.songyangyu.com 现在会通过 301 永久跳转到 chess.integ.life，并保留原路径和查询参数。',
    ],
  },
  {
    version: '2026.08.10-multilingual-ui-id',
    date: '2026-08-10',
    title: '核心界面支持八种语言',
    changes: [
      '新增中文、英语、西班牙语、法语、德语、印尼语、日语和韩语切换；首次访问自动匹配浏览器语言，选择会保存在本机。',
      '登录、全局导航、同步状态、棋谱库、课程入口和版本页已完成本地化；专业课程与棋谱原文继续保留中文，避免棋理术语失真。',
    ],
  },
  {
    version: '2026.08.10-course-progress-sync',
    date: '2026-08-10',
    title: '课程进度支持跨设备同步',
    changes: [
      '86 节课程的本课、次日和七日复习状态现在与账号同步；换设备登录后可继续原来的学习计划。',
      '离线完成复习仍会先保存在本机，恢复联网后自动合并；旧版仅保存在浏览器的复习记录会在首次打开课程时自动迁移。',
    ],
  },
  {
    version: '2026.08.09-observability',
    date: '2026-08-09',
    title: '改进稳定性诊断',
    changes: [
      '页面访问和意外错误现在会进入独立的象棋状态看板，发生渲染故障时会显示可恢复的中文提示。',
    ],
  },
  {
    version: '2026.07.26-unified-login-callback',
    date: '2026-07-26',
    title: '修复统一登录回调',
    changes: [
      '统一登录现在从 chess.integ.life 同域发起并回调，避免旧 API 域名保存的 state cookie 无法在新域名读取。',
      '登录失败时会直接显示可读的中文原因，不再显示以 %E7 开头的编码字符串。',
    ],
  },
  {
    version: '2026.07.25-same-domain-api',
    date: '2026-07-25',
    title: '网页与后端统一使用同一域名',
    changes: [
      '棋局、同步和登录回调现在统一通过 chess.integ.life/api 访问，不再把浏览器带到旧 API 域名。',
    ],
  },
  {
    version: '2026.07.25-github-organization',
    date: '2026-07-25',
    title: '象棋项目迁入 Integ Life Organization',
    changes: [
      '源码仓库继续保持私有，网页发布仓库迁入统一的 Integ Life Organization；网站域名和访问方式不变。',
    ],
  },
  {
    version: '2026.07.25-central-login-only',
    date: '2026-07-25',
    title: '象棋统一使用中心登录',
    changes: [
      '登录页不再展示本地用户名、密码或注册入口；所有登录统一进入 Integ.Life 中心认证，并使用象棋主题。',
    ],
  },
  {
    version: '2026.07.25-unified-login',
    date: '2026-07-25',
    title: '象棋接入 Integ.Life 统一登录',
    changes: [
      '登录页现在优先使用 Integ.Life 统一登录，可复用其他已接入应用的中心登录状态；原象棋账号登录继续保留。',
      '中心身份会映射为独立的象棋本地会话；旧象棋账号没有可信邮箱，因此不会仅凭同名用户名自动合并。',
      'Snake GCP 后端部署现在能正确检查受保护的 Caddy 证书文件，不再把权限不足误报成证书缺失。',
    ],
  },
  {
    version: '2026.07.25-integ-life-domain',
    date: '2026-07-25',
    title: '象棋站点迁移到 Integ.Life 域名',
    changes: [
      '前端生产地址迁移到 chess.integ.life；棋局、离线数据与后端 API 地址保持不变。',
    ],
  },
  {
    version: '2026.07.14-browser-engine-persistent-cache',
    date: '2026-07-14',
    title: '浏览器 AI 下载一次后持续保存在本机',
    changes: [
      '用户确认体积后，完整 ElephantEye 包写入独立 Cache Storage，并在浏览器支持时申请 persistent storage；刷新或再次启动直接读取缓存。',
      '停止 Worker 只释放 32 MiB 运行内存，不会删除引擎文件，也不会在下次启动时重复消耗 GitHub Pages 下载流量。',
      '下载区新增明确的“删除本地引擎文件”操作；浏览器授予持久存储后，只有主动点击或清除本站点数据才会移除应用管理的引擎缓存。',
    ],
  },
  {
    version: '2026.07.14-browser-engine-lab',
    date: '2026-07-14',
    title: '浏览器 AI 实验先确认体积，再从 GitHub Pages 下载',
    changes: [
      '新增隐藏的浏览器引擎试验台：打开页面只读取小型体积清单，不会自动下载 ElephantEye Worker 或 WebAssembly。',
      '下载按钮会预先显示发布包的精确体积与运行内存；引擎文件全部由 GitHub Pages 静态站点提供，不经过后端 server 或 /api。',
      '实验使用独立 Worker 计算并由前端规则内核复核返回着法；PWA 明确排除全部引擎文件，安装或更新应用不会静默预缓存。',
    ],
  },
  {
    version: '2026.07.12-repetition-adjudication-boundary',
    date: '2026-07-12',
    title: '重复、长将与长捉改为逐着判断责任',
    changes: [
      '“合法着、重复与胜负”由三段扩为五段，先完成棋子走法、自将与照面过滤，再比较棋子摆放和行棋方是否真正重复。',
      '循环局面要求逐着标记将军、追捉目标、被迫应对与普通变位，先比较双方责任，再按比赛采用规则决定变着、负或和，不套用简单三次重复。',
      '五道独立复习题和规则判例同步改为保存完整循环证据；课程明确当前内核只判合法着、将死与困毙，不自动裁决重复、长将或长捉。',
    ],
  },
  {
    version: '2026.07.12-course-review-exercise-audit',
    date: '2026-07-12',
    title: '八十六课独立练习完成全覆盖审查',
    changes: [
      '规则课补入 8 道镜像视角、规则联动与合法性流水线练习，实战复盘课补入 10 道隔日或七日复验练习；两类课程现均为每课五题。',
      '全课程 86 课现有 430 道独立延迟练习，全部互不重复且不少于 55 个字符；练习继续保存在各阶段 exercises 文件。',
      '课程页删除已无调用的通用复习提示，PatternLesson 改为强制提供独立题库；现有复习卡、完成门槛与交互保持不变。',
    ],
  },
  {
    version: '2026.07.12-endgame-review-exercises',
    date: '2026-07-12',
    title: '十六节实用残局课补齐八十道独立延迟练习',
    changes: [
      '残局课原本由共享页面生成的通用复习提示，改为 80 道逐课练习并统一保存在 endgames exercises 文件。',
      '每课五题分别训练胜和条件重建、主例局复算、迁移局面盲算、边界反例和个人棋谱迁移，具体记录双方职责、关键点、守方资源、候选次序与重判信号。',
      '继续复用现有复习卡、32 盘 canonical 例局与完成门槛；五着片段仍不冒充完整定式证明或 Pikafish 结论。',
    ],
  },
  {
    version: '2026.07.11-middlegame-plan-review-exercises',
    date: '2026-07-11',
    title: '十节中局攻防计划课补齐五十道独立延迟练习',
    changes: [
      '攻防计划课原本由共享页面生成的通用复习提示，改为 50 道逐课练习并统一保存在 middlegamePlans exercises 文件。',
      '每课五题分别训练计划条件重建、主例局复算、迁移局面盲算、失败反例和个人棋谱迁移，具体记录目标、到场兵力、次序、最强回应、稳定终点与转换信号。',
      '继续复用现有复习卡、20 盘 canonical 例局与完成门槛；合法计划仍只作比较，不冒充 Pikafish 排名。',
    ],
  },
  {
    version: '2026.07.11-middlegame-review-exercises',
    date: '2026-07-11',
    title: '十节中局形势判断课补齐五十道独立延迟练习',
    changes: [
      '形势判断课原本由共享页面生成的通用复习提示，改为 50 道逐课练习并统一保存在 middlegame exercises 文件。',
      '每课五题分别训练评价因素重建、主例局复算、迁移局面盲算、失败反例和个人棋谱迁移，具体记录棋子任务、到达速度、最强回应与重评触发点。',
      '继续复用现有复习卡、20 盘 canonical 例局与完成门槛；合法候选仍只作计划比较，不冒充 Pikafish 排名。',
    ],
  },
  {
    version: '2026.07.11-tactic-review-exercises',
    date: '2026-07-11',
    title: '十节基本战术课补齐五十道独立延迟练习',
    changes: [
      '战术课原本由共享页面生成的通用复习提示，改为 50 道逐课练习并统一保存在 tactics exercises 文件。',
      '每课五题分别训练成立条件、主例局复算、迁移局面盲算、失败反例和个人棋谱迁移，逐项检查目标、强制性、兼应、接受拒绝与稳定收益。',
      '继续复用现有复习卡、20 盘 canonical 例局与完成门槛；合法偏离仍只作计划比较，不冒充 Pikafish 优劣。',
    ],
  },
  {
    version: '2026.07.11-mate-review-exercises',
    date: '2026-07-11',
    title: '十节基本杀法课补齐五十道独立延迟练习',
    changes: [
      '杀法课原本由共享页面生成的通用复习提示，改为 50 道逐课练习并统一保存在 mates exercises 文件。',
      '每课五题分别训练杀形重建、主例局复算、第二终局盲算、失败反例和个人棋谱迁移，逐项检查逃点、炮架、马腿、保护与守方应手。',
      '继续复用现有复习卡、20 盘 canonical 例局与完成门槛；九盘将死、一盘困毙的规则终局和页面题型保持不变。',
    ],
  },
  {
    version: '2026.07.11-foundation-review-exercises',
    date: '2026-07-11',
    title: '八节规则课补齐三十二道独立延迟练习',
    changes: [
      '规则课原本由页面临时拼接的通用复习提示，改为 32 道逐课练习并统一保存在 foundation exercises 文件，课程练习总数由 24 增至 56。',
      '每课四题分别训练规则重建、棋盘判定、反例验证和个人棋谱迁移，具体覆盖九宫河界、车马炮、象眼马腿、应将困毙、将帅照面、记谱与自将。',
      '继续复用现有棋盘、推演入口和复习卡；本地 WXF 教材校验和、TypeScript / Go 规则内核、完成门槛与页面题型保持不变。',
    ],
  },
  {
    version: '2026.07.11-opening-review-exercises',
    date: '2026-07-11',
    title: '十二节开局课补齐六十道独立延迟练习',
    changes: [
      '开局课原本由页面临时拼接的通用复习提示，改为 60 道逐课练习并统一保存在 opening exercises 文件。',
      '每课五题分别训练判断框架、局面复算、代表局结构转换、个人棋谱迁移和次日或七日复查，具体记录 FEN、候选、回应与停止背谱信号。',
      '继续复用现有复习卡、十二盘完整代表局与二十四道局面题；课程来源、完成门槛和页面题型保持不变。',
    ],
  },
  {
    version: '2026.07.11-practice-review-exercises',
    date: '2026-07-11',
    title: '十节实战复盘课补齐四十道独立延迟练习',
    changes: [
      '十课原本由页面临时拼接的通用复习提示，改为 40 道逐课练习并统一保存在 practice exercises 文件。',
      '每课四题依次训练方法重建、完整例局回放、个人棋谱迁移和下一步训练，具体记录 FEN、候选、回应、证据与复查日期。',
      '继续复用现有次日与七日复习卡；十盘来源例局、719 个半回合、棋盘题和概念题保持不变。',
    ],
  },
  {
    version: '2026.07.11-course-source-boundary',
    date: '2026-07-11',
    title: '课程页专注学习，不再提供第三方来源跳转',
    changes: [
      '完整课程路线与 86 节课移除社区原始页和资料页跳转，棋盘推演、完整棋谱及课程导航入口保持不变。',
      '例局卡继续显示来源库和 canonical ID；134 盘课程例局的 sourceUrl 仍保存在版本化数据与本地 SQLite provenance 中。',
      '资料与版权页面继续集中保存原始链接、本地快照校验和及使用边界，课程正文不承担来源浏览功能。',
    ],
  },
  {
    version: '2026.07.11-opening-exercises',
    date: '2026-07-11',
    title: '十二节开局练习独立存储并落实红黑双边判断',
    changes: [
      '12 道概念题和 24 道局面题的检查点统一抽离到 opening exercises 文件，页面表现保持不变。',
      '修正原先部分课程两道局面题都轮到红方的问题；现在每课固定一题红方走、一题黑方走。',
      '36 个概念选项反馈全部扩写，具体说明出子、车路、走序、守方插入手段、转置和脱谱后的候选生成。',
    ],
  },
  {
    version: '2026.07.11-tactic-exercises',
    date: '2026-07-11',
    title: '十节基本战术题独立存储并补齐计算闭环',
    changes: [
      '十节战术课的概念题抽离到独立 exercises 文件；五着主线和迁移盲算继续使用 20 盘来源例局，现有题型保持不变。',
      '30 个选项反馈全部扩写，覆盖捉双、串打、牵制、闪击、引离、堵塞、腾挪、除根、兑弃子与顿挫。',
      '每条反馈都会继续检查强制性、兼应、接受与拒绝、稳定节点和最终净收益；测试锁定十课映射与最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-mate-exercises',
    date: '2026-07-11',
    title: '十节基本杀法题独立存储并补齐防守验证',
    changes: [
      '十节杀法课的概念题抽离到独立 exercises 文件；五着主线和第二终局继续使用 20 盘来源例局，页面题型保持不变。',
      '30 个选项反馈全部扩写，覆盖白脸将、双车错、重炮、闷杀、卧槽马、挂角马、马后炮、铁门栓、弃车杀士和困毙。',
      '每条反馈都会继续检查炮架、马腿、逃点、近身子保护与守方破坏资源；测试锁定十课映射、唯一正确项及最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-foundation-exercises',
    date: '2026-07-11',
    title: '八节规则课三类练习统一独立存储',
    changes: [
      '八节基础课的棋盘预测、规则判例和概念检查统一抽离到 exercises 文件，每课三类、共 24 道练习，页面操作保持不变。',
      '24 个选择反馈全部扩写，逐项解释河界、炮架、象眼、应将、困毙、将帅照面、中文记谱和自将的判断顺序。',
      '课程概览明确显示 24 道练习；切课会收起上一课判例依据，并纠正基础课对本地 WXF 教材的来源说明，测试锁定练习映射和讲解深度。',
    ],
  },
  {
    version: '2026.07.11-practice-exercises',
    date: '2026-07-11',
    title: '十节实战复盘题独立存储并补齐证据链',
    changes: [
      '十节计算、实战与复盘课的概念题抽离到独立 exercises 文件；课堂片段、完整棋谱和三项复盘产物继续沿用现有数据与页面。',
      '30 个选项反馈全部扩写，覆盖候选、强制变化、最佳回应、防漏、用时、批注、无引擎复盘、引擎验证、开局体系和毕业分析。',
      '反馈明确每一步需要保存和核验的证据，并把错误选择对应到具体训练；测试锁定题目映射、唯一正确项及最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-endgame-exercises',
    date: '2026-07-11',
    title: '十六节残局题独立存储并补齐胜和依据',
    changes: [
      '十六节残局课的概念题抽离到独立 exercises 文件；逐着题和迁移题继续使用 32 盘来源局面，页面交互与课程入口保持不变。',
      '48 个选项反馈全部扩写，覆盖将帅、兵卒、等着、堡垒、马炮车、复合残局、兑子转换与实战防守的具体判断条件。',
      '反馈明确规则错误、守方资源和胜和重判触发点；测试锁定题目与十六课一一对应、每课唯一正确项及最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-middlegame-plan-exercises',
    date: '2026-07-11',
    title: '中局计划题独立存储并补齐转换条件',
    changes: [
      '十节中局攻防与计划课的概念题抽离到独立 exercises 文件；逐着题和迁移题继续由两组来源例局提供，课程页面不用新增题型系统。',
      '30 个选项反馈全部扩写，覆盖集中兵力、开线、弃子、增援、兑攻子、反击、转翼、战术兑现、转残局和大师案例。',
      '每个答案都会继续说明对手的破坏资源和计划停止条件；测试锁定题目与十课一一对应、每课唯一正确项及最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-middlegame-exercises',
    date: '2026-07-11',
    title: '中局判断题独立存储并补齐推理',
    changes: [
      '十节中局形势判断课的概念题从课程正文抽离到独立 exercises 目录；逐着题和迁移题继续由两组独立例局数据提供，页面操作保持不变。',
      '30 个选项反馈全部扩写，答题后会继续检查动态子力、先手连续性、差子、开线速度、马炮位置、兵形、将帅安全、简化与求变条件。',
      '错误选项不再只返回“不对”；反馈会指出被忽略的对手资源和重判触发点，测试同时锁定题目与十课一一对应及最低讲解深度。',
    ],
  },
  {
    version: '2026.07.11-opening-quiz-feedback',
    date: '2026-07-11',
    title: '开局课程补齐测验结构判断',
    changes: [
      '十二节开局课的 36 个选项反馈全部扩写；答题后会看到这步完成或推迟的开发任务、子力协调与走序取舍。',
      '反馈分别解释出车、最差子、转置、屏风马、过河车、五七炮、反宫马、顺列炮和三类弹性体系，不再只返回开局名称或结论。',
      '课程测试现在覆盖杀法、战术与开局共 96 条反馈的最低深度；合法偏离仍只作计划比较，不冒充 Pikafish 排名。',
    ],
  },
  {
    version: '2026.07.11-tactic-quiz-feedback',
    date: '2026-07-11',
    title: '基本战术课补齐测验计算依据',
    changes: [
      '十节战术课的 30 个选项反馈全部扩写；答题后会继续检查兼应、强制性、同线关系、保护变化和局面稳定时的净收益。',
      '捉双、串打、牵制、闪击、引离、堵塞、腾挪、除根、弃子与顿挫分别使用对应计算条件，不再只返回术语标签。',
      '课程测试把杀法与战术共 60 条反馈统一锁定在不少于 30 个字符；例局、迁移题和 Pikafish 展示边界保持不变。',
    ],
  },
  {
    version: '2026.07.11-mate-quiz-feedback',
    date: '2026-07-11',
    title: '基本杀法课补齐测验推理过程',
    changes: [
      '十节杀法课的 30 个选项反馈全部扩写；答题后会看到杀形成立条件、实际控制线或逃点，以及需要排除的防守资源。',
      '白脸将、双车错、重炮、闷杀、卧槽马、挂角马、马后炮、铁门栓、大胆穿心与困毙分别使用自己的判断依据，不再返回通用短句。',
      '课程测试要求杀法课每条测验反馈不少于 30 个字符；棋谱主线、迁移题和 Pikafish 展示边界保持不变。',
    ],
  },
  {
    version: '2026.07.11-foundation-quiz-feedback',
    date: '2026-07-11',
    title: '规则基础课补齐答题判断依据',
    changes: [
      '八节规则课的 24 个选项反馈全部补成完整判断链：先指出所选答案涉及的规则，再说明为什么成立或为什么不能解除当前问题。',
      '新增课程门槛，要求规则课每条反馈不少于 30 个字符，避免答题后只看到“正确”或“与规则无关”的标签式结论。',
      '规则课答题反馈加入礼貌播报，键盘与读屏用户选择答案后也能及时获得结果。',
    ],
  },
  {
    version: '2026.07.11-pattern-step-depth',
    date: '2026-07-11',
    title: '六类棋谱课补强逐着目的与偏离风险',
    changes: [
      '审查 330 组主线目的与偏离风险，扩写其中 44 条过短说明；重点补清杀法逃点、应将、炮架，战术目标保护与中局增援时机。',
      '44 段分布在 38 组逐着说明中；保留其余 292 组已经足量的课程原文，不做批量同义改写。',
      '全课程测试现在要求 660 段逐着目的与风险说明均不少于 18 个字符，并继续逐着验证棋谱合法性。',
    ],
  },
  {
    version: '2026.07.11-specific-pattern-options',
    date: '2026-07-11',
    title: '六类棋谱课补齐所选候选的具体说明',
    changes: [
      '杀法、战术、中局、残局与复盘课程选中非社区主线后，现在先解释这枚棋子的 ICCS 起止点、落点区域、线路变化、开车路或吃子效果。',
      '主线目的和偏离风险继续并列展示，迁移题也会说明学生实际选择了什么；页面明确这些是合法走法比较，不是 Pikafish 劣着判定。',
      '候选生成与着法说明从页面收敛到共享课程逻辑；测试覆盖 330 个主线位置、56 个迁移位置和 703 条候选说明。',
    ],
  },
  {
    version: '2026.07.11-specific-opening-variations',
    date: '2026-07-11',
    title: '开局变招改为逐招说明实际取舍',
    changes: [
      '十二课每一步的两条合法变招现在写明 ICCS 起止点、落点区域、线路变化、开车路或吃子效果，不再给同类棋子复制同一段说明。',
      '偏离主线时区分“同一枚子改换落点”和“先走另一枚子”，并明确哪项主线任务被改变或推迟；这些仍是计划比较，不是 Pikafish 排名。',
      '推演、局面题和代表局真实分叉共用同一套规则感知说明；测试固定 228 条变招说明合法、足量且同局面互不相同。',
    ],
  },
  {
    version: '2026.07.11-opening-move-explanations',
    date: '2026-07-11',
    title: '十二课开局主线补齐逐着讲解',
    changes: [
      '扩写全部 114 条开局主线注释；每一步现在说明局面变化、完成的开局任务，以及紧接着需要防范或继续完成的工作。',
      '删除“红马自然开发”“黑车快速开发”等只有标签没有因果的短注释，并以课程主题分别解释中心、车路、河界、走序、支援和转入中局。',
      '新增最低讲解深度测试，并继续用规则内核验证十二条主线中的每一步均合法。',
    ],
  },
  {
    version: '2026.07.11-course-copy-qa',
    date: '2026-07-11',
    title: '补齐局面身份概念并增加课程文案审查',
    changes: [
      'ECCO 与转置课把和前文语义重合的阵型命名概念卡改为局面身份，补充棋子位置、行棋方和规则状态三项判据。',
      '课程测试现在检查 86 课内部的讲解标题、概念、检查清单和判断要点不得精确重复，防止内容扩写时出现占位式复述。',
    ],
  },
  {
    version: '2026.07.11-canonical-course-routes',
    date: '2026-07-11',
    title: '完整课程棋谱统一使用 canonical 路由身份',
    changes: [
      '十二盘开局代表局与十盘复盘完整棋谱不再使用 course-example 或 practice 别名，入口统一为 canonical-加 64 位 ID。',
      '公共棋谱注册表按 ID 去重；同一棋局若同时来自资源目录和课程，保留课程版完整着法与来源批注。',
      '测试固定公共棋谱 ID 唯一且不再出现旧课程别名；本地 dataset 身份、前端路由和页面展示现在一致。',
    ],
  },
  {
    version: '2026.07.11-course-canonical-ids',
    date: '2026-07-11',
    title: '课程例局显示完整 canonical ID',
    changes: [
      '杀法、战术、中局、残局与复盘课的主例局和第二例局来源卡现在显示数据集中的完整 canonical ID。',
      '十二盘开局代表局同时显示完整 ID、来源库与原始 URL，课程入口可以直接追到去重后的棋局身份。',
      '长 ID 在手机端允许任意换行；没有新增查询接口，也没有把本地 dataset 或 Pikafish 结果发布到后端。',
    ],
  },
  {
    version: '2026.07.11-course-source-catalog',
    date: '2026-07-11',
    title: '资源页补齐课程资料来源与本地校验信息',
    changes: [
      '资源页新增八项课程资料，覆盖 WXF 入门与课程研究、Wikibooks、Chess.com 和象棋棋谱网的开局资料。',
      '每项同时展示公开原始链接、本地快照文件名、SHA-256 前缀和摘要或版权边界，规则课来源链接现在有真实落点。',
      '课程资料与 canonical 棋谱数据分区展示；第三方全文仍只保存在本地研究目录，不随前端发布。',
    ],
  },
  {
    version: '2026.07.11-foundation-ruling-recall',
    date: '2026-07-11',
    title: '八节规则课判例改为先作答再看依据',
    changes: [
      '八个棋盘判例先完整显示问题，要求写下结论和适用规则后，再主动展开规则依据。',
      '课程概览分开统计八道判例与八道检查题，避免把阅读判例误当成已经完成判断。',
      '间隔复习增加结论、规则和反例三项主动回忆；仍复用原生折叠，不新增诊断系统或后端进度。',
    ],
  },
  {
    version: '2026.07.11-opening-blind-candidates',
    date: '2026-07-11',
    title: '开局局面题改为先生成候选再看选项',
    changes: [
      '十二节开局课的两道局面题先隐藏三选一，要求写出至少两着候选、各自的对手回应和所影响的开局任务。',
      '完成纸面判断后再显示合法选项与主线反馈，切换局面或课程时重新隐藏，避免靠记忆选项完成练习。',
      '候选生成任务进入间隔复习；社区主线仍只用于比较计划，不冒充尚未完成的 Pikafish 排序。',
    ],
  },
  {
    version: '2026.07.11-opening-adaptation',
    date: '2026-07-11',
    title: '十二节开局课补齐脱谱应变与转中局条件',
    changes: [
      '每节课增加三项专属检查，要求先识别对手的新威胁，再重排未完成的出子、车路、河界与安全任务。',
      '中炮、屏风马、过河车、五七炮、反宫马、顺列炮和弹性体系分别明确何时不能再机械恢复课内阵型。',
      '兵形接触、中心打开、强制交换或主战场确定等停止背谱条件进入完整例局和间隔复习；内容不冒充 Pikafish 结论。',
    ],
  },
  {
    version: '2026.07.11-endgame-defense-boundaries',
    date: '2026-07-11',
    title: '十六节残局课补齐守方资源与重判条件',
    changes: [
      '将帅、兵卒、等着、堡垒、马炮车与复合残局各增加封锁、循环、换子、改炮架、塞马腿和牵制等守方资源。',
      '第二局面明确将位、先后手、兵的高度、炮架或对应关系改变时必须停止照搬旧结论并重判胜和。',
      '守方资源进入间隔复习；社区题名和五着片段仍不冒充完整定式证明或 Pikafish 评分。',
    ],
  },
  {
    version: '2026.07.11-plan-stop-conditions',
    date: '2026-07-11',
    title: '十节中局计划课增加停止与转换条件',
    changes: [
      '集中兵力、开线、弃子、增援、兑攻子、反击、转翼、战术兑现、转残局与大师案例各增加对手破坏手段。',
      '第二局面明确何时必须停止原计划，以及应转向巩固、换目标、主动防守、长将、简化或重新评价。',
      '停止与转换条件进入间隔复习；社区首着仍用于比较执行思路，不冒充 Pikafish 计划排序。',
    ],
  },
  {
    version: '2026.07.11-middlegame-counterplay',
    date: '2026-07-11',
    title: '十节形势判断课增加对手资源',
    changes: [
      '子力、先手、差子、开放线、马炮位置、兵形、将帅安全、简化与求变各增加对手反驳和重新评价触发点。',
      '第二局面选着后继续检查拒绝交换、反先、抢线、赶马、拆炮架或反突破，避免把首轮评价当成固定结论。',
      '共享提示统一为“替对手找招”并进入间隔复习；内容是待验算候选，不冒充 Pikafish 计划排序。',
    ],
  },
  {
    version: '2026.07.11-mates-defense',
    date: '2026-07-11',
    title: '十节杀法课补齐防守资源',
    changes: [
      '白脸将、双车错、天地炮、闷杀、卧槽马、挂角马、马后炮、铁门栓、大胆穿心与困毙各增加具体防守检查。',
      '第二终局选着后要求继续寻找逃将、吃子、垫子、移炮架、塞马腿、反将或保留合法着，不只记住进攻首着。',
      '防守检查进入次日与七日复习；内容是待验算候选，不冒充 Pikafish 最佳防守。',
    ],
  },
  {
    version: '2026.07.11-tactics-defense',
    date: '2026-07-11',
    title: '十节战术课补齐防守方找招',
    changes: [
      '捉双、串打、牵制、闪击、引离、堵塞、拦截、除根、兑子和顿挫各增加一组具体防守资源。',
      '第二例局选着后展开“替防守方找招”，要求检查兼应、反先、拒绝、换线或重建保护，而不只背社区首着。',
      '防守方找招进入次日与七日复习；这些内容是待验算候选，不冒充尚未完成的 Pikafish 最佳着结论。',
    ],
  },
  {
    version: '2026.07.11-opening-model-branches',
    date: '2026-07-11',
    title: '十二节开局课标出代表局真实分叉',
    changes: [
      '每盘开局代表局自动找出与课内主线的第一个不同着；若完整走完主线，则标出主线后的第一步实战延伸。',
      '真实分叉明确显示双方走法、实际计划和被推迟的开局任务；延伸局面说明既有结构怎样开始接受实战检验。',
      '十二盘完整例局均保留 canonical ID 与社区来源；测试固定分叉或延伸点，比较不冒充 Pikafish 优劣。',
    ],
  },
  {
    version: '2026.07.11-review-deliverables',
    date: '2026-07-11',
    title: '十节复盘课明确可交付产物',
    changes: [
      '第八阶段十节课各增加三项“本课复盘产物”，覆盖候选表、最佳回应、防漏记录、用时、批注、无引擎复盘、引擎设置、开局体系和毕业训练单。',
      '无引擎原始想法、社区资料和引擎证据继续分层保存；引擎课要求先核验自己的候选，不统计没有学习价值的全盘首选率。',
      '三项产物进入次日与七日复习提示，并由课程测试检查完整性；复习卡不再把三至四项任务误写成“两项”。',
    ],
  },
  {
    version: '2026.07.11-foundation-rulings',
    date: '2026-07-11',
    title: '八节规则课增加具体判例',
    changes: [
      '每节规则课增加一个“先判断、再展开答案”的具体判例，覆盖双方路数、双炮架、兵卒后退、移炮架应将、被将应对、将帅照面、黑方记谱和重复局面。',
      '判例继续使用本课棋盘和原生折叠答案，并加入次日与七日复习提示；不新增独立诊断系统。',
      '规则课程测试新增判例完整性门槛，规则结论继续以项目双规则内核、perft 与本地资料为边界。',
    ],
  },
  {
    version: '2026.07.11-curriculum-sync',
    date: '2026-07-11',
    title: '完整学习路线与八十六课保持一致',
    changes: [
      '修正规则与开局阶段总纲中已经漂移的课程名称，使八阶段目录与实际开放的 86 课逐项一致。',
      '每个阶段卡片增加与上一阶段通过标准的衔接说明，帮助学习者判断什么时候适合进入下一阶段。',
      '新增跨模块一致性测试；以后实际课程增删或改名而总纲未同步时，测试会直接失败。',
    ],
  },
  {
    version: '2026.07.11-endgame-transfer',
    date: '2026-07-11',
    title: '实用残局增加胜和边界迁移训练',
    changes: [
      '十六节实用残局课各增加一个不同社区局面，要求先写预期胜、和、负，标出关键点、双方职责、最危险反击和三个候选次序。',
      '第二组例局覆盖亮帅、单兵、等着、堡垒、双兵、马炮车定式、复合残局、兑子转换和防守，专门比较材料相近但结论可能不同的胜和边界。',
      '新增例局保留 canonical ID 与社区来源，80 个半回合由规则内核验证；社区题名只作分类线索，不冒充完整残局证明或本地 Pikafish 评分。',
    ],
  },
  {
    version: '2026.07.11-middlegame-plans-transfer',
    date: '2026-07-11',
    title: '中局攻防计划增加迁移训练',
    changes: [
      '十节中局攻防课各增加一个不同社区局面，要求先写目标、到场兵力、执行次序、对手反击、计划终点和三个候选计划。',
      '第二组例局覆盖集中兵力、弃炮开路、弃子攻杀、准确补防、兑子解围、解杀还杀、声东击西、冲兵打双、兑子转残局和吕钦评注案例。',
      '新增例局保留 canonical ID 与社区来源，50 个半回合由规则内核验证；社区首着不冒充本地 Pikafish 唯一着。',
    ],
  },
  {
    version: '2026.07.11-middlegame-transfer',
    date: '2026-07-11',
    title: '中局判断增加第二局面迁移训练',
    changes: [
      '十节中局形势判断课各增加一个不同社区局面，要求先写局面评价、三个候选计划和对手回应，再查看社区首着与迁移说明。',
      '第二组例局覆盖动态子力、势、差子改善、中路突破、马炮位置、兑兵结构、将帅安全、优势简化和劣势对攻，均保留 canonical ID 与原始来源。',
      '规则测试逐着验证新增 50 个半回合；合法偏离只用于比较计划，不在本地 Pikafish 评分完成前标作引擎劣着。',
      '迁移区按课程类型使用不同检查清单：杀法检查控制点与马腿炮架，战术检查强制性，中局要求完整评价与三个候选计划。',
    ],
  },
  {
    version: '2026.07.11-mates-transfer',
    date: '2026-07-11',
    title: '基本杀法增加第二终局迁移训练',
    changes: [
      '十节基本杀法课各增加一个不同终局；完成主线讲解后，先盲算三个半回合，再查看社区例局首着与迁移说明。',
      '第二组九盘将死题和一盘困毙题均来自本地 canonical dataset，保留题名、game ID、来源库与社区原始 URL。',
      '规则测试逐着重放 50 个半回合，并在终局确认九盘 checkmate 与一盘 stalemate；仅有杀法标题但终局仍在进行的候选已排除。',
    ],
  },
  {
    version: '2026.07.11-tactics-transfer',
    date: '2026-07-11',
    title: '基本战术增加跨局面迁移练习',
    changes: [
      '十节基本战术课各增加第二个不同局面；学生先按成立条件盲算三个半回合，再查看合法候选与社区例局首着。',
      '捉双、串打、牵制、闪击、引离、堵塞、拦截、消除保护、兑子和顿挫各使用一盘不同的本地 canonical game，保留题名、来源库和原始 URL。',
      '第二例局共 50 着由规则内核逐着验证；合法偏离仍不冒充 Pikafish 劣着，评分数据完成前只比较是否满足战术条件。',
    ],
  },
  {
    version: '2026.07.11-training-gradient',
    date: '2026-07-11',
    title: '课程练习增加逐级盲算难度',
    changes: [
      '杀法课继续提供三选一引导；战术、中局、残局和实战复盘课改为先写候选、对手回应与判断，再显示合法选项。',
      '各阶段课程头部明确训练要求，从杀形识别、三至五着计算，逐步提高到局面评价、胜和判断和完整五着盲算。',
      '规则基础页补充本地 WXF、Wikibooks 与双规则内核来源入口，八个阶段均可追溯资料边界。',
      '完整开局例局统一使用“半回合”标注长度，避免“手数”和半回合单位混写。',
    ],
  },
  {
    version: '2026.07.11-spaced-review',
    date: '2026-07-11',
    title: '八十六课增加延迟复习闭环',
    changes: [
      '规则、开局、杀法、战术、中局、残局和实战复盘共 86 课统一增加本课、次日与七日复习卡。',
      '完成推演并答对概念检查后才能安排复习；每次复习要求先主动复述判断条件，再回到棋盘重做关键局面。',
      '复习进度只保存在当前设备，不新增生产后端接口，也不上传本地学习记录。',
      '全课程审查确认 66 盘专题例局互不重复且保留来源 URL；开局和复盘完整例局继续由规则内核逐着验证。',
    ],
  },
  {
    version: '2026.07.11-calculation-review',
    date: '2026-07-11',
    title: '十课计算、实战与复盘训练',
    changes: [
      '第八阶段上线十节综合课，覆盖候选着、强制变化、最佳回应、防漏、时间管理、批注、无引擎复盘、引擎验证、个人开局体系和毕业分析。',
      '每课包含三段方法讲解、执行清单、五着预测练习、变序风险和概念检查；课堂片段完成后可打开完整棋谱继续批注与推演。',
      '十盘完整例局从本地 Vietcotuong、WXF 和东萍 canonical dataset 固定导出，保留 canonical ID、社区来源和完整着法，并由规则内核逐着验证合法。',
      '引擎课明确先无引擎复盘再验证，并要求保存引擎身份与搜索设置；本地 Pikafish 批量评分完成前不展示分值或最佳着排名。',
    ],
  },
  {
    version: '2026.07.11-middlegame-plans',
    date: '2026-07-11',
    title: '十课中局攻防与计划训练',
    changes: [
      '第六阶段上线十节中局攻防课，覆盖集中兵力、打开线路、弃子开门、及时增援、兑子解围、解杀还杀、两翼转换、取势打双、转入残局和大师案例。',
      '每课包含三段概念讲解、执行条件、五着社区中局主线、逐着目的、变序风险和概念检查。',
      '十个例局从本地 canonical dataset 的实战中局、中局妙手、中局答疑与弃子中局专题固定导出，保留 game ID、题名、来源库和原始 URL；50 着全部由规则内核验证合法。',
      '课程明确社区主线与引擎评分的边界；Pikafish 本地评分完成前，不展示其他合法着的优劣排序。',
    ],
  },
  {
    version: '2026.07.11-middlegame-evaluation',
    date: '2026-07-11',
    title: '十课中局形势判断训练',
    changes: [
      '第五阶段上线十节中局形势判断课，覆盖动态子力、先手与空间、差子改善、开放线、马炮位置、兵形、将帅安全、简化和求变。',
      '每课包含三段概念讲解、判断清单、五着社区主线、逐着目的、变序风险和概念检查。',
      '十个例局从本地 canonical dataset 的“形势判断”专题固定导出，保留 game ID、题名、来源库和原始 URL；50 着全部由规则内核验证合法。',
      '合法候选着只用于比较计划，不显示尚未完成的 Pikafish 评分，也不把社区主线包装成引擎唯一着。',
    ],
  },
  {
    version: '2026.07.11-practical-endgames',
    date: '2026-07-11',
    title: '十六课实用残局训练',
    changes: [
      '第七阶段上线十六节实用残局课，覆盖将帅活动、兵卒、等着、堡垒、马炮车残局、兑子转换与实战防守。',
      '每课包含三段概念讲解、判断条件、五着社区定式主线、逐着目的、变序风险和概念检查。',
      '十六个例局从本地 canonical dataset 的残局基础、胜和定式、残局答疑等集合固定导出，保留 game ID、题名、来源库和原始 URL；80 着全部由规则内核验证合法。',
      '社区题名只作为分类依据，五着片段不冒充完整胜和证明；Pikafish 本地评分完成前不展示引擎优劣。',
    ],
  },
  {
    version: '2026.07.11-basic-tactics',
    date: '2026-07-11',
    title: '十课基本战术训练',
    changes: [
      '第三阶段上线十节基本战术课，覆盖捉双、串打、牵制、闪击、引离、堵塞、拦截、消除保护、兑子和顿挫。',
      '每课包含三段概念讲解、成立条件、防守方法、五着社区题局主线、逐着选着反馈、变序风险和概念检查。',
      '十个例题从本地 canonical dataset 按明确战术标题固定导出，保留 game ID、社区题名、来源库和原始 URL；50 着全部由规则内核验证合法。',
      '杀法课与战术课共用同一套棋盘训练组件；合法候选着不标成引擎优劣，等待本地 Pikafish 评分完成后再做比较。',
    ],
  },
  {
    version: '2026.07.11-basic-mates',
    date: '2026-07-11',
    title: '十课基本杀法训练',
    changes: [
      '第二阶段上线十节基本杀法课，覆盖白脸将、双车错、重炮、闷杀、卧槽马、挂角马、马后炮、铁门栓、大胆穿心和困毙。',
      '每课先解释成立条件、防守方法和常见误判，再逐着练习五步社区题局主线；每一步都说明当前目的，以及改变次序必须重新检查的风险。',
      '十个例局从本地 canonical games 按明确杀法标题选取，保留原始社区链接；课程终局由规则内核验证为将死或困毙。',
      '课程练习只陈述社区主线与规则结论，不把尚未完成的 Pikafish 评分伪装成唯一最佳着。',
    ],
  },
  {
    version: '2026.07.11-course-deep-dive',
    date: '2026-07-11',
    title: '完整学习路线与规则基础课',
    changes: [
      '课程首页升级为八阶段、86 课的完整学习路线，覆盖规则、杀法、战术、开局、中局、残局、计算和实战复盘，并明确每阶段通过标准。',
      '首批上线八节规则与记谱课，每课包含三段详细讲解、关键记忆点和即时检查题；现有十二节开局课移到独立入口继续保留完整训练闭环。',
      '十二节开局课各新增三段独立深度讲解，覆盖双方计划、关键走序、结构优缺点、常见误区和脱谱后的判断方法。',
      '本地整理 WXF、维基教科书、Chess.com 和象棋棋谱网等社区资料，保留来源、使用边界、分类目录和文件校验值。',
      '课程文字基于多份资料重新组织和独立表达，不直接发布第三方全文，也不使用尚未完成的 Pikafish 分数下优劣结论。',
    ],
  },
  {
    version: '2026.07.11-course-system',
    date: '2026-07-11',
    title: '开局课程升级为完整训练体系',
    changes: [
      '十二节开局课统一为“概念理解、主线与变招推演、局面练习、典型对局复盘”四个学习环节，课程目录与课内进度更加清晰。',
      '每课新增两道真实合法局面的选着练习和一道概念检查题；作答后会解释主线计划，以及其他合法选择暂时耽误的任务。',
      '从本地 179,097 盘 canonical games 中按课程开局分类匹配十二盘典型实战，保留棋手、赛果、赛事、开局、完整着法和社区来源。',
      '典型实战可在课内逐着回放，也可打开完整棋谱继续分支推演；课程不展示尚未完成的 Pikafish 评分。',
    ],
  },
  {
    version: '2026.07.11-qipu-catalog',
    date: '2026-07-11',
    title: '资源页改为分类棋谱目录',
    changes: [
      '资源页现在以 179,097 盘 canonical games 的六类目录为主，展示分类总数、主要合集和每类八盘可直接推演的代表棋谱。',
      '目录棋谱保留棋手、结果、开局、赛事、合集和原始来源；完整分页目录会在只读 dataset 正式同步后接入。',
      '公共棋谱暂时隐藏质量分、平均 cp 损失、失误数和评分排序，等待 Pikafish 全量评分完成后再决定展示方式。',
    ],
  },
  {
    version: '2026.07.11-course-explanations',
    date: '2026-07-11',
    title: '开局课先讲清概念，再逐着比较',
    changes: [
      '十二课全部增加完整导读、四个基础概念解释和上棋盘前检查清单；进入课程时先学习概念，再主动开始逐着推演。',
      '每一步主线都会列出两条当前局面的真实合法变招，并解释它优先完成的任务，以及相较主线暂时放弃了什么。',
      '变招只表达结构与走序取舍，不把尚未完成 Pikafish 评分的选择伪装成引擎结论。',
      '本地评分遇到将死或困毙局面时会直接记录终局评价，不再因为引擎没有可走着法而中断后续棋谱。',
    ],
  },
  {
    version: '2026.07.11-opening-course',
    date: '2026-07-11',
    title: '十二课国际象棋开局课程',
    changes: [
      '新增十二课开局基础课程，从出子效率、车路与河界等判断原则，逐步进入中炮、屏风马、反宫马、顺炮、列炮、仙人指路和飞相等常见体系。',
      '每课提供可逐着回放的棋盘、中文记谱和意图解释，并能把任意课堂局面直接带入推演。',
      '每课加入即时反馈选择题；手机使用课程选择器，桌面使用完整目录，均保留触控友好的操作尺寸。',
      '修正社区棋谱坐标方向与和局识别；单局非法 PGN 现在会被记录并跳过，不再阻塞其余本地 dataset 导入。',
    ],
  },
  {
    version: '2026.07.10-qipu-prefix-graph',
    date: '2026-07-10',
    title: '公共棋谱合并为共享局面图',
    changes: [
      '本地棋谱 dataset 扩展为三个社区来源，保留赛事、日期、轮次、地点、棋手、队伍、开局和来源版本等 metadata。',
      '相同完整棋局会跨来源去重，但每个来源自己的 metadata 和原始链接仍会保留。',
      '相同走子前缀共享走法边；不同走子顺序到达同一 FEN 时也只保存一个局面，方便把相同开局与转置局面放在一起分析。',
      'Pikafish 局面评分按唯一 state 缓存，多盘棋遇到同一局面时不再重复计算。',
    ],
  },
  {
    version: '2026.07.10-local-qipu-dataset',
    date: '2026-07-10',
    title: '棋谱评分改为本地 dataset 流程',
    changes: [
      '社区棋谱拉取、合法性校验和 Pikafish 批量评分改为只在本机运行，不占用生产后端的 CPU、磁盘和网络。',
      '本地任务会增量生成独立 SQLite dataset；源文件未变化且已评分的棋谱会直接跳过。',
      '生产后端不再部署棋谱 worker；等 dataset 字段稳定后，只同步已经生成并校验过的数据集。',
    ],
  },
  {
    version: '2026.07.10-scored-qipu-library',
    date: '2026-07-10',
    title: '公共棋谱自动整理与引擎评分',
    changes: [
      '新增可在本机运行的独立棋谱处理进程，拉取社区棋谱库，并按开局、中局、残局、战术题、精选和赛事实战自动分类。',
      '使用独立 Pikafish 引擎抽样评估每局棋谱，给出 0–100 质量分、平均着法损失和明显失误次数。',
      '公共棋谱列表新增棋手/赛事/开局搜索、分类筛选与评分优先或最新收录排序。',
      '棋谱卡片会显示质量等级、开局、引擎评分依据和原始来源，可直接回放并继续深度分析。',
    ],
  },
  {
    version: '2026.07.10-coordinated-themes',
    date: '2026-07-10',
    title: '棋盘与网页主题联动',
    changes: [
      '切换棋盘主题时，网页背景、顶部导航、卡片、表单、按钮与文字配色会同步切换，避免棋盘与界面割裂。',
      '紫檀木雕采用暖色木纹与鎏金层次；量子霓虹使用深空玻璃与青红辉光；星河鎏金延伸夜空、星尘与金色光泽。',
      '登录页也会沿用并允许切换本机主题；经典轻量保持纯色背景且不启用装饰动画，继续作为低资源回退路径。',
      '整站主题适配手机和桌面，并遵循系统“减少动态效果”设置。',
    ],
  },
  {
    version: '2026.07.10-board-themes',
    date: '2026-07-10',
    title: '四套棋盘主题',
    changes: [
      '新增经典轻量、紫檀木雕、量子霓虹和星河鎏金四套棋盘主题，可从顶部导航随时切换。',
      '紫檀木雕强化木纹、浮雕棋子与投影层次；量子霓虹采用深空玻璃和青红光轨；星河鎏金加入流金线条与星尘闪耀。',
      '主题选择会保存在本机；经典轻量主题不启用装饰滤镜或动画，低性能设备可随时回退。',
      '动态主题会遵循系统“减少动态效果”设置，手机与桌面均保持完整棋盘交互。',
    ],
  },
  {
    version: '2026.07.10-security-sync',
    date: '2026-07-10',
    title: '账号安全与同步可靠性',
    changes: [
      '引擎走子和流式分析现在仅对登录用户开放，并增加频率限制，避免共享引擎被单个客户端长期占用。',
      '登录和注册增加频率限制，密码存储升级为 bcrypt；已有账号会在下次成功登录时自动升级。',
      '同步会区分已写入、版本冲突和非法棋谱，冲突时自动以服务端较新版本完成收敛。',
      '请求日志不再保存密码、登录令牌、请求体或响应体，并限制单次请求体大小。',
      '恢复 Cloudflare HTTPS 回源所需的 Nginx 443 配置，并补充 521 排查与回滚记录。',
    ],
  },
  {
    version: '2026.07.08-qipu-resources',
    date: '2026-07-08',
    title: '棋谱资源与推演批注',
    changes: [
      '棋谱库新增“资源”分类，整理公开棋谱来源、推荐分类和可推演棋谱入口。',
      '新增平台内置棋谱格式，支持主线、变着和每一步批注，并可直接打开到推演页。',
      '推演页会清晰展示当前着法批注，保留批注编辑能力。',
      '优化手机端推演布局，把变着树放到棋盘上方，减少棋谱和棋盘之间的距离。',
      '参考主流象棋网站分类方式，资源页新增按用途找棋谱和网站分类参考。',
      '棋盘视角切换文案改为“黑方视角 / 红方视角”。',
      '增强 PWA 更新机制，启动、回到前台和定时检查线上版本，发现新版本后自动刷新。',
      '推演页把变着树、棋盘、上一步和下一步放在同一操作区域，方便按谱连续推演。',
      '统一棋谱数据模型，对局记录也保存可扩展的变着树，线性着法保留为主线摘要。',
      '后端部署切换为用户级 systemd 服务托管，发布时会重启并保留旧二进制备份。',
      '对局回放页新增删除棋谱能力，可删除自己的对战记录或棋谱。',
      '修复部分 PWA 环境下对局通知触发时页面崩溃的问题。',
      '修复旧棋谱 moves 为空时棋谱库和对战历史页面崩溃的问题。',
      '在线匹配和好友房等待时新增取消按钮，可退出等待并释放服务端匹配位。',
      '在线对局状态改为持久化保存，部署或后端重启后进入对局页会自动恢复未完成对局。',
      '在线对局结束后会显示“已自动保存”和“回放 / 分析”入口，可直接打开死亡回放。',
    ],
  },
  {
    version: '2026.07.07-logo',
    date: '2026-07-07',
    title: '象棋主题 Logo',
    changes: [
      '新增象棋棋子风格的应用 Logo。',
      '更新首页和登录页的品牌展示。',
      '更新 PWA 安装图标，安装到桌面时会显示新 Logo。',
    ],
  },
  {
    version: '2026.07.07-play-history',
    date: '2026-07-07',
    title: '对战页新增历史回顾',
    changes: [
      '对战页新增“历史”小 tab，可查看所有对战记录。',
      '点击历史记录可进入棋谱回放页，逐步回顾并打开引擎分析。',
      '回放页可从任意局面继续创建推演。',
    ],
  },
  {
    version: '2026.07.07-room',
    date: '2026-07-07',
    title: '好友房邀请对局',
    changes: [
      '新增创建好友房能力，生成房间码和邀请链接。',
      '好友打开邀请链接后可加入同一局在线对战。',
      '好友房不会自动匹配机器人，会等待被邀请的好友加入。',
    ],
  },
  {
    version: '2026.07.07-online-match',
    date: '2026-07-07',
    title: '在线匹配与 10 分钟计时',
    changes: [
      '新增在线匹配入口，优先匹配真人。',
      '等待约 8 秒无人匹配时自动进入对应难度的人机局。',
      '在线对局双方默认各 10 分钟，并由后端按走子方扣时。',
      '在线对局会自动保存到棋谱库。',
      '改进 PWA 更新流程，避免旧版本缓存和刷新循环。',
    ],
  },
  {
    version: '2026.07.07-auth',
    date: '2026-07-07',
    title: '账号注册与登录',
    changes: [
      '新增账号注册、登录、退出和当前用户状态。',
      '棋谱、推演和同步数据按用户隔离。',
      '第一个注册用户会接管旧版本留下的匿名棋谱。',
    ],
  },
]

export const latestChangelog = changelog[0]

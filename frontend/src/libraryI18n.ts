// Strings for the Library "Resources" tab and the Library card in Analysis (all 8 interface locales).
// Game summaries and move notes live with the data (qipu/classics.ts, qipu/studies.ts): zh-CN and English,
// other locales show English.
import type { Locale } from './i18n'

export interface LibraryText {
  eyebrow: string
  title: string
  intro: string
  /** "{count} games" */
  gameCount: string
  /** "{count} moves" (full moves, not plies) */
  moveCount: string
  filterAria: string
  eraAll: string
  eraRomantic: string
  eraClassical: string
  eraModern: string
  resultWhite: string
  resultBlack: string
  resultDraw: string
  openInAnalysis: string
  studiesTitle: string
  studiesIntro: string
  openStudy: string
  sourcesTitle: string
  sourcesBody: string
  scoreNoteLabel: string
  fromLibrary: string
  backToLibrary: string
  studyNotFound: string
}

export const libraryMessages: Record<Locale, LibraryText> = {
  'zh-CN': {
    eyebrow: '名局库', title: '经典名局', intro: '1750 至 1930 年的著名对局，每局都有我们自己写的简短讲解。在推演页打开，可以逐步回放、看开局名、读每一步的批注，也可以从任意一步开始自己推演。',
    gameCount: '{count} 局', moveCount: '{count} 回合', filterAria: '按年代筛选',
    eraAll: '全部', eraRomantic: '浪漫主义时代（1750–1880）', eraClassical: '古典时代（1881–1913）', eraModern: '大师时代（1914–1930）',
    resultWhite: '白胜', resultBlack: '黑胜', resultDraw: '和棋',
    openInAnalysis: '在推演中打开', studiesTitle: '带讲解的开局学习线', studiesIntro: '两条短主线，每一步都有批注，并各带一个分支。适合在推演页继续加入自己的变化。', openStudy: '打开学习线',
    sourcesTitle: '来源与授权', sourcesBody: '着法记录是历史事实，这些对局在 1930 年或更早进行和发表，属于公有领域。每局都与至少两份已发表的棋谱（棋谱数据库、维基百科、PGN 合集）逐步核对过；各出处不一致的地方会在棋谱说明里注明。讲解文字由我们自己撰写，没有复制书籍、维基百科或棋谱网站的文字。开局名称来自 lichess-org/chess-openings（CC0）。不使用 Lichess 直播棋谱（CC BY-SA）。',
    scoreNoteLabel: '棋谱说明', fromLibrary: '来自名局库', backToLibrary: '返回经典名局', studyNotFound: '找不到这份棋谱，它可能已被移除。已为你打开空白棋盘。',
  },
  en: {
    eyebrow: 'Library', title: 'Classic games', intro: 'Famous games from 1750 to 1930, each with a short commentary of our own. Open one in Analysis to replay it move by move, see the opening name, read the notes, or branch off and try your own ideas.',
    gameCount: '{count} games', moveCount: '{count} moves', filterAria: 'Filter by era',
    eraAll: 'All', eraRomantic: 'Romantic era (1750–1880)', eraClassical: 'Classical era (1881–1913)', eraModern: 'Masters (1914–1930)',
    resultWhite: 'White won', resultBlack: 'Black won', resultDraw: 'Draw',
    openInAnalysis: 'Open in Analysis', studiesTitle: 'Annotated opening lines', studiesIntro: 'Two short main lines with a note on every move and one branch each. Open them in Analysis and add your own variations.', openStudy: 'Open line',
    sourcesTitle: 'Sources and licences', sourcesBody: 'Move lists are historical facts, and these games were played and published in 1930 or earlier, so they are in the public domain. Every score was compared move by move with at least two published copies (game databases, Wikipedia, PGN collections); where they disagree, the game says so. The commentary is our own and copies no text from books, Wikipedia or game sites. Opening names come from lichess-org/chess-openings (CC0). Lichess broadcast games (CC BY-SA) are not used.',
    scoreNoteLabel: 'About the score', fromLibrary: 'From the Library', backToLibrary: 'Back to classic games', studyNotFound: 'This game could not be found; it may have been removed. An empty board is open instead.',
  },
  es: {
    eyebrow: 'Biblioteca', title: 'Partidas clásicas', intro: 'Partidas célebres de 1750 a 1930, cada una con un breve comentario propio. Ábrelas en Análisis para reproducirlas jugada a jugada, ver el nombre de la apertura, leer las notas o probar tus propias ideas.',
    gameCount: '{count} partidas', moveCount: '{count} jugadas', filterAria: 'Filtrar por época',
    eraAll: 'Todas', eraRomantic: 'Época romántica (1750–1880)', eraClassical: 'Época clásica (1881–1913)', eraModern: 'Maestros (1914–1930)',
    resultWhite: 'Ganan las blancas', resultBlack: 'Ganan las negras', resultDraw: 'Tablas',
    openInAnalysis: 'Abrir en Análisis', studiesTitle: 'Líneas de apertura comentadas', studiesIntro: 'Dos líneas cortas con una nota en cada jugada y una variante cada una. Ábrelas en Análisis y añade tus propias variantes.', openStudy: 'Abrir línea',
    sourcesTitle: 'Fuentes y licencias', sourcesBody: 'Las jugadas son hechos históricos y estas partidas se jugaron y publicaron en 1930 o antes, por lo que son de dominio público. Cada partida se comparó jugada a jugada con al menos dos copias publicadas (bases de datos, Wikipedia, colecciones PGN); si difieren, la partida lo indica. Los comentarios son nuestros y no copian textos de libros, Wikipedia ni sitios de partidas. Los nombres de aperturas proceden de lichess-org/chess-openings (CC0). No se usan partidas de retransmisiones de Lichess (CC BY-SA).',
    scoreNoteLabel: 'Sobre la notación', fromLibrary: 'De la Biblioteca', backToLibrary: 'Volver a las partidas clásicas', studyNotFound: 'No se encontró esta partida; puede que se haya retirado. Se abrió un tablero vacío.',
  },
  fr: {
    eyebrow: 'Bibliothèque', title: 'Parties classiques', intro: 'Des parties célèbres de 1750 à 1930, chacune avec un court commentaire de notre main. Ouvrez-les dans Analyse pour les rejouer coup par coup, voir le nom de l’ouverture, lire les notes ou essayer vos propres idées.',
    gameCount: '{count} parties', moveCount: '{count} coups', filterAria: 'Filtrer par époque',
    eraAll: 'Toutes', eraRomantic: 'Époque romantique (1750–1880)', eraClassical: 'Époque classique (1881–1913)', eraModern: 'Les maîtres (1914–1930)',
    resultWhite: 'Les Blancs gagnent', resultBlack: 'Les Noirs gagnent', resultDraw: 'Nulle',
    openInAnalysis: 'Ouvrir dans Analyse', studiesTitle: 'Lignes d’ouverture commentées', studiesIntro: 'Deux lignes courtes, avec une note à chaque coup et une variante chacune. Ouvrez-les dans Analyse et ajoutez vos propres variantes.', openStudy: 'Ouvrir la ligne',
    sourcesTitle: 'Sources et licences', sourcesBody: 'Les coups joués sont des faits historiques, et ces parties ont été jouées et publiées en 1930 ou avant : elles sont dans le domaine public. Chaque partie a été comparée coup par coup avec au moins deux copies publiées (bases de parties, Wikipédia, recueils PGN) ; en cas de divergence, la partie le signale. Les commentaires sont les nôtres et ne copient aucun texte de livres, de Wikipédia ou de sites de parties. Les noms d’ouvertures viennent de lichess-org/chess-openings (CC0). Les parties des retransmissions Lichess (CC BY-SA) ne sont pas utilisées.',
    scoreNoteLabel: 'À propos de la notation', fromLibrary: 'De la Bibliothèque', backToLibrary: 'Retour aux parties classiques', studyNotFound: 'Cette partie est introuvable ; elle a peut-être été retirée. Un échiquier vide est ouvert à la place.',
  },
  de: {
    eyebrow: 'Bibliothek', title: 'Klassische Partien', intro: 'Berühmte Partien von 1750 bis 1930, jede mit einem kurzen eigenen Kommentar. In der Analyse kannst du sie Zug für Zug nachspielen, den Eröffnungsnamen sehen, die Anmerkungen lesen oder eigene Ideen ausprobieren.',
    gameCount: '{count} Partien', moveCount: '{count} Züge', filterAria: 'Nach Epoche filtern',
    eraAll: 'Alle', eraRomantic: 'Romantik (1750–1880)', eraClassical: 'Klassik (1881–1913)', eraModern: 'Meister (1914–1930)',
    resultWhite: 'Weiß gewinnt', resultBlack: 'Schwarz gewinnt', resultDraw: 'Remis',
    openInAnalysis: 'In der Analyse öffnen', studiesTitle: 'Kommentierte Eröffnungslinien', studiesIntro: 'Zwei kurze Hauptlinien mit einer Anmerkung zu jedem Zug und je einer Abzweigung. Öffne sie in der Analyse und ergänze eigene Varianten.', openStudy: 'Linie öffnen',
    sourcesTitle: 'Quellen und Lizenzen', sourcesBody: 'Zugfolgen sind historische Tatsachen, und diese Partien wurden 1930 oder früher gespielt und veröffentlicht; sie sind gemeinfrei. Jede Partie wurde Zug für Zug mit mindestens zwei veröffentlichten Abschriften verglichen (Partiedatenbanken, Wikipedia, PGN-Sammlungen); wo sie abweichen, steht es bei der Partie. Die Kommentare sind unsere eigenen und übernehmen keinen Text aus Büchern, Wikipedia oder Partiedatenbanken. Eröffnungsnamen stammen aus lichess-org/chess-openings (CC0). Partien aus Lichess-Übertragungen (CC BY-SA) werden nicht verwendet.',
    scoreNoteLabel: 'Zur Notation', fromLibrary: 'Aus der Bibliothek', backToLibrary: 'Zurück zu den klassischen Partien', studyNotFound: 'Diese Partie wurde nicht gefunden; vielleicht wurde sie entfernt. Stattdessen ist ein leeres Brett geöffnet.',
  },
  id: {
    eyebrow: 'Pustaka', title: 'Partai klasik', intro: 'Partai terkenal dari tahun 1750 sampai 1930, masing-masing dengan ulasan singkat dari kami. Buka di Analisis untuk memutar ulang langkah demi langkah, melihat nama pembukaan, membaca catatan, atau mencoba ide Anda sendiri.',
    gameCount: '{count} partai', moveCount: '{count} langkah', filterAria: 'Saring menurut era',
    eraAll: 'Semua', eraRomantic: 'Era romantik (1750–1880)', eraClassical: 'Era klasik (1881–1913)', eraModern: 'Para master (1914–1930)',
    resultWhite: 'Putih menang', resultBlack: 'Hitam menang', resultDraw: 'Remis',
    openInAnalysis: 'Buka di Analisis', studiesTitle: 'Jalur pembukaan dengan catatan', studiesIntro: 'Dua jalur utama singkat dengan catatan di setiap langkah dan satu cabang masing-masing. Buka di Analisis dan tambahkan variasi Anda sendiri.', openStudy: 'Buka jalur',
    sourcesTitle: 'Sumber dan lisensi', sourcesBody: 'Urutan langkah adalah fakta sejarah, dan partai-partai ini dimainkan serta diterbitkan pada tahun 1930 atau sebelumnya sehingga berada di domain publik. Setiap partai dibandingkan langkah demi langkah dengan setidaknya dua salinan yang diterbitkan (basis data partai, Wikipedia, kumpulan PGN); jika berbeda, hal itu dicatat pada partainya. Ulasan ditulis sendiri dan tidak menyalin teks dari buku, Wikipedia, atau situs partai. Nama pembukaan berasal dari lichess-org/chess-openings (CC0). Partai siaran Lichess (CC BY-SA) tidak digunakan.',
    scoreNoteLabel: 'Tentang notasi', fromLibrary: 'Dari Pustaka', backToLibrary: 'Kembali ke partai klasik', studyNotFound: 'Partai ini tidak ditemukan; mungkin sudah dihapus. Papan kosong dibuka sebagai gantinya.',
  },
  ja: {
    eyebrow: 'ライブラリ', title: '古典の名局', intro: '1750 年から 1930 年までの有名な対局を、私たち自身の短い解説付きで収録しています。検討で開くと、一手ずつ再生し、オープニング名や各手の解説を見ながら、好きな局面から自分の手を試せます。',
    gameCount: '{count} 局', moveCount: '{count} 手', filterAria: '時代で絞り込む',
    eraAll: 'すべて', eraRomantic: 'ロマン派の時代（1750–1880）', eraClassical: '古典の時代（1881–1913）', eraModern: '巨匠の時代（1914–1930）',
    resultWhite: '白の勝ち', resultBlack: '黒の勝ち', resultDraw: '引き分け',
    openInAnalysis: '検討で開く', studiesTitle: '解説付きのオープニング', studiesIntro: '全手に解説が付いた短い本線が 2 本、それぞれ分岐が 1 つあります。検討で開いて自分の変化を加えられます。', openStudy: 'ラインを開く',
    sourcesTitle: '出典とライセンス', sourcesBody: '指し手の記録は歴史的事実であり、これらの対局は 1930 年以前に指され発表されたためパブリックドメインです。各局は公開されている少なくとも 2 つの棋譜（棋譜データベース、ウィキペディア、PGN 集）と一手ずつ照合し、食い違いがある場合はその局に記しています。解説は独自に書いたもので、書籍・ウィキペディア・棋譜サイトの文章は使っていません。オープニング名は lichess-org/chess-openings（CC0）によります。Lichess の中継棋譜（CC BY-SA）は使用していません。',
    scoreNoteLabel: '棋譜について', fromLibrary: 'ライブラリより', backToLibrary: '古典の名局へ戻る', studyNotFound: 'この棋譜は見つかりませんでした。削除された可能性があります。代わりに空の盤を開きました。',
  },
  ko: {
    eyebrow: '라이브러리', title: '고전 명국', intro: '1750년부터 1930년까지의 유명한 대국을 저희가 직접 쓴 짧은 해설과 함께 모았습니다. 분석에서 열면 한 수씩 재생하고, 오프닝 이름과 수마다의 해설을 보며, 원하는 수에서 직접 다른 수를 시험해 볼 수 있습니다.',
    gameCount: '{count}국', moveCount: '{count}수', filterAria: '시대별로 보기',
    eraAll: '전체', eraRomantic: '낭만주의 시대 (1750–1880)', eraClassical: '고전 시대 (1881–1913)', eraModern: '거장의 시대 (1914–1930)',
    resultWhite: '백 승', resultBlack: '흑 승', resultDraw: '무승부',
    openInAnalysis: '분석에서 열기', studiesTitle: '해설이 있는 오프닝 라인', studiesIntro: '모든 수에 해설이 달린 짧은 본선 두 개와 각각의 분기 하나가 있습니다. 분석에서 열고 자신의 변화를 추가해 보세요.', openStudy: '라인 열기',
    sourcesTitle: '출처와 라이선스', sourcesBody: '기보의 수순은 역사적 사실이며, 이 대국들은 1930년 이전에 두어지고 발표되어 퍼블릭 도메인입니다. 각 대국은 공개된 기보 최소 두 가지(기보 데이터베이스, 위키백과, PGN 모음)와 한 수씩 대조했으며, 서로 다른 부분은 해당 대국에 적어 두었습니다. 해설은 직접 작성했으며 책, 위키백과, 기보 사이트의 문장을 옮기지 않았습니다. 오프닝 이름은 lichess-org/chess-openings(CC0)에서 가져왔습니다. Lichess 중계 기보(CC BY-SA)는 사용하지 않습니다.',
    scoreNoteLabel: '기보에 대해', fromLibrary: '라이브러리에서', backToLibrary: '고전 명국으로 돌아가기', studyNotFound: '이 기보를 찾을 수 없습니다. 삭제되었을 수 있습니다. 대신 빈 보드를 열었습니다.',
  },
}

export function fillLibrary(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

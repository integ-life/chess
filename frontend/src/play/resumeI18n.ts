import type { Locale } from '../i18n'

/** Interrupted games (2026-12-09): continue a game vs the computer, a disconnected opponent, game in progress. */
export interface ResumeMessages {
  /** {opponent} e.g. "Stockfish level 3"; {n} = the move number the game is at */
  continueGame: string; continueAction: string; abandonAction: string
  gameInProgress: string; returnToGame: string
  opponentAwayWaiting: string; opponentAwayGone: string; claimWin: string; keepWaiting: string
  abandonedWin: string; abandonedLoss: string; abandonedNeutral: string
}

export const resumeMessages: Record<Locale, ResumeMessages> = {
  'zh-CN': {
    continueGame: '继续你和{opponent}的对局 · 第 {n} 回合', continueAction: '继续', abandonAction: '放弃',
    gameInProgress: '对局进行中：对手 {opponent} · 第 {n} 回合', returnToGame: '回到对局',
    opponentAwayWaiting: '对手已断线，正在等待…（{time}）', opponentAwayGone: '对手一直没有回来。', claimWin: '判我获胜', keepWaiting: '继续等待',
    abandonedWin: '对手离开了对局，你赢了', abandonedLoss: '你离开对局太久，判负', abandonedNeutral: '{loser}离开了对局',
  },
  en: {
    continueGame: 'Continue your game vs {opponent} · move {n}', continueAction: 'Continue', abandonAction: 'Abandon',
    gameInProgress: 'Game in progress vs {opponent} · move {n}', returnToGame: 'Return',
    opponentAwayWaiting: 'Opponent disconnected — waiting… ({time})', opponentAwayGone: 'Your opponent has not come back.', claimWin: 'Claim the win', keepWaiting: 'Keep waiting',
    abandonedWin: 'Your opponent left the game. You win.', abandonedLoss: 'You were away too long and lost the game', abandonedNeutral: '{loser} left the game',
  },
  es: {
    continueGame: 'Continúa tu partida contra {opponent} · jugada {n}', continueAction: 'Continuar', abandonAction: 'Abandonar',
    gameInProgress: 'Partida en curso contra {opponent} · jugada {n}', returnToGame: 'Volver',
    opponentAwayWaiting: 'Tu rival se desconectó. Esperando… ({time})', opponentAwayGone: 'Tu rival no ha vuelto.', claimWin: 'Reclamar la victoria', keepWaiting: 'Seguir esperando',
    abandonedWin: 'Tu rival abandonó la partida. ¡Ganas!', abandonedLoss: 'Estuviste ausente demasiado tiempo y perdiste la partida', abandonedNeutral: 'Las {loser} abandonaron la partida',
  },
  fr: {
    continueGame: 'Reprendre votre partie contre {opponent} · coup {n}', continueAction: 'Reprendre', abandonAction: 'Abandonner',
    gameInProgress: 'Partie en cours contre {opponent} · coup {n}', returnToGame: 'Revenir',
    opponentAwayWaiting: 'Adversaire déconnecté — en attente… ({time})', opponentAwayGone: 'Votre adversaire n’est pas revenu.', claimWin: 'Réclamer la victoire', keepWaiting: 'Continuer d’attendre',
    abandonedWin: 'Votre adversaire a quitté la partie. Vous gagnez.', abandonedLoss: 'Vous êtes parti trop longtemps et avez perdu la partie', abandonedNeutral: 'Les {loser} ont quitté la partie',
  },
  de: {
    continueGame: 'Partie gegen {opponent} fortsetzen · Zug {n}', continueAction: 'Fortsetzen', abandonAction: 'Verwerfen',
    gameInProgress: 'Laufende Partie gegen {opponent} · Zug {n}', returnToGame: 'Zurück zur Partie',
    opponentAwayWaiting: 'Gegner getrennt — warte… ({time})', opponentAwayGone: 'Dein Gegner ist nicht zurückgekommen.', claimWin: 'Sieg beanspruchen', keepWaiting: 'Weiter warten',
    abandonedWin: 'Dein Gegner hat die Partie verlassen. Du gewinnst.', abandonedLoss: 'Du warst zu lange weg und hast die Partie verloren', abandonedNeutral: '{loser} hat die Partie verlassen',
  },
  id: {
    continueGame: 'Lanjutkan partai melawan {opponent} · langkah {n}', continueAction: 'Lanjutkan', abandonAction: 'Tinggalkan',
    gameInProgress: 'Partai berlangsung melawan {opponent} · langkah {n}', returnToGame: 'Kembali',
    opponentAwayWaiting: 'Lawan terputus — menunggu… ({time})', opponentAwayGone: 'Lawan Anda belum kembali.', claimWin: 'Klaim kemenangan', keepWaiting: 'Tetap menunggu',
    abandonedWin: 'Lawan meninggalkan partai. Anda menang.', abandonedLoss: 'Anda pergi terlalu lama dan kalah', abandonedNeutral: '{loser} meninggalkan partai',
  },
  ja: {
    continueGame: '{opponent}との対局を続ける・{n}手目', continueAction: '続ける', abandonAction: 'やめる',
    gameInProgress: '対局中：{opponent}・{n}手目', returnToGame: '対局に戻る',
    opponentAwayWaiting: '相手の接続が切れました。待っています…（{time}）', opponentAwayGone: '相手が戻ってきません。', claimWin: '勝ちを申請', keepWaiting: '待ち続ける',
    abandonedWin: '相手が対局を離れました。あなたの勝ちです', abandonedLoss: '長く離れていたため負けになりました', abandonedNeutral: '{loser}が対局を離れました',
  },
  ko: {
    continueGame: '{opponent}와(과)의 대국 이어 두기 · {n}수째', continueAction: '이어 두기', abandonAction: '그만두기',
    gameInProgress: '진행 중인 대국: {opponent} · {n}수째', returnToGame: '대국으로 돌아가기',
    opponentAwayWaiting: '상대의 연결이 끊겼어요. 기다리는 중… ({time})', opponentAwayGone: '상대가 돌아오지 않았어요.', claimWin: '승리 요청', keepWaiting: '계속 기다리기',
    abandonedWin: '상대가 대국을 떠났어요. 승리했어요', abandonedLoss: '너무 오래 자리를 비워 패배했어요', abandonedNeutral: '{loser}이(가) 대국을 떠났어요',
  },
}

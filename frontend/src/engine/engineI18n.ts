// Strings for the on-device engine (label, loading, fallbacks, licence), 2026-12-09.
import type { Locale } from '../i18n'

export interface EngineMessages {
  /** small label on games played by the on-device engine */
  onDevice: string
  onDeviceTitle: string
  /** "Loading engine… 42%" while the WASM downloads (shown after 1 s) */
  loading: string
  loadingNoPercent: string
  /** the on-device engine could not start: the server engine plays instead */
  fallbackServer: string
  /** no on-device engine and no connection: the easy bot plays */
  fallbackEasy: string
  /** guest board: the on-device engine could not start, the easy bot plays */
  fallbackGuest: string
  /** licence line: "Engine: Stockfish 19 (GPLv3)" + source / licence links */
  licence: string
  source: string
  licenceText: string
  /** Analysis: the on-device engine is analysing (offline or the server is slow) */
  analysisOnDevice: string
}

export const engineMessages: Record<Locale, EngineMessages> = {
  'zh-CN': {
    onDevice: '本机引擎', onDeviceTitle: '电脑的着法在你的设备上计算，不用联网',
    loading: '正在载入引擎… {pct}%', loadingNoPercent: '正在载入引擎…',
    fallbackServer: '本机引擎无法启动，改由服务器引擎下棋。',
    fallbackEasy: '本机引擎无法启动，且当前离线：将与内置的简单电脑对弈。',
    fallbackGuest: '本机引擎无法启动，现在由内置的简单电脑对弈。',
    licence: '引擎：Stockfish {version}（GPLv3）', source: '源代码', licenceText: '许可证',
    analysisOnDevice: '本机分析',
  },
  en: {
    onDevice: 'On-device engine', onDeviceTitle: 'The computer’s moves are worked out on your device, no connection needed',
    loading: 'Loading engine… {pct}%', loadingNoPercent: 'Loading engine…',
    fallbackServer: 'The on-device engine could not start, so the server engine plays.',
    fallbackEasy: 'The on-device engine could not start and you are offline: you will play the built-in easy bot.',
    fallbackGuest: 'The on-device engine could not start, so you are playing the built-in easy bot.',
    licence: 'Engine: Stockfish {version} (GPLv3)', source: 'Source', licenceText: 'Licence',
    analysisOnDevice: 'On-device analysis',
  },
  es: {
    onDevice: 'Motor en el dispositivo', onDeviceTitle: 'Las jugadas del ordenador se calculan en tu dispositivo, sin conexión',
    loading: 'Cargando el motor… {pct}%', loadingNoPercent: 'Cargando el motor…',
    fallbackServer: 'El motor del dispositivo no pudo iniciarse; juega el motor del servidor.',
    fallbackEasy: 'El motor del dispositivo no pudo iniciarse y no hay conexión: jugarás contra el bot sencillo integrado.',
    fallbackGuest: 'El motor del dispositivo no pudo iniciarse; juegas contra el bot sencillo integrado.',
    licence: 'Motor: Stockfish {version} (GPLv3)', source: 'Código fuente', licenceText: 'Licencia',
    analysisOnDevice: 'Análisis en el dispositivo',
  },
  fr: {
    onDevice: 'Moteur sur l’appareil', onDeviceTitle: 'Les coups de l’ordinateur sont calculés sur votre appareil, sans connexion',
    loading: 'Chargement du moteur… {pct} %', loadingNoPercent: 'Chargement du moteur…',
    fallbackServer: 'Le moteur de l’appareil n’a pas pu démarrer : le moteur du serveur joue.',
    fallbackEasy: 'Le moteur de l’appareil n’a pas pu démarrer et vous êtes hors ligne : vous jouerez contre le petit moteur intégré.',
    fallbackGuest: 'Le moteur de l’appareil n’a pas pu démarrer : vous jouez contre le petit moteur intégré.',
    licence: 'Moteur : Stockfish {version} (GPLv3)', source: 'Code source', licenceText: 'Licence',
    analysisOnDevice: 'Analyse sur l’appareil',
  },
  de: {
    onDevice: 'Engine auf dem Gerät', onDeviceTitle: 'Die Computerzüge werden auf deinem Gerät berechnet, ohne Verbindung',
    loading: 'Engine wird geladen… {pct} %', loadingNoPercent: 'Engine wird geladen…',
    fallbackServer: 'Die Engine auf dem Gerät konnte nicht starten, daher spielt die Server-Engine.',
    fallbackEasy: 'Die Engine auf dem Gerät konnte nicht starten und du bist offline: Du spielst gegen den eingebauten leichten Bot.',
    fallbackGuest: 'Die Engine auf dem Gerät konnte nicht starten, daher spielst du gegen den eingebauten leichten Bot.',
    licence: 'Engine: Stockfish {version} (GPLv3)', source: 'Quellcode', licenceText: 'Lizenz',
    analysisOnDevice: 'Analyse auf dem Gerät',
  },
  id: {
    onDevice: 'Mesin di perangkat', onDeviceTitle: 'Langkah komputer dihitung di perangkatmu, tanpa koneksi',
    loading: 'Memuat mesin… {pct}%', loadingNoPercent: 'Memuat mesin…',
    fallbackServer: 'Mesin di perangkat tidak dapat dijalankan, jadi mesin server yang bermain.',
    fallbackEasy: 'Mesin di perangkat tidak dapat dijalankan dan Anda sedang offline: Anda akan melawan bot mudah bawaan.',
    fallbackGuest: 'Mesin di perangkat tidak dapat dijalankan, jadi Anda melawan bot mudah bawaan.',
    licence: 'Mesin: Stockfish {version} (GPLv3)', source: 'Kode sumber', licenceText: 'Lisensi',
    analysisOnDevice: 'Analisis di perangkat',
  },
  ja: {
    onDevice: '端末内エンジン', onDeviceTitle: 'コンピューターの指し手はこの端末で計算します（接続不要）',
    loading: 'エンジンを読み込み中… {pct}%', loadingNoPercent: 'エンジンを読み込み中…',
    fallbackServer: '端末内エンジンを起動できなかったため、サーバーのエンジンが指します。',
    fallbackEasy: '端末内エンジンを起動できず、オフラインです。内蔵のやさしいボットと対局します。',
    fallbackGuest: '端末内エンジンを起動できなかったため、内蔵のやさしいボットと対局しています。',
    licence: 'エンジン：Stockfish {version}（GPLv3）', source: 'ソースコード', licenceText: 'ライセンス',
    analysisOnDevice: '端末内で解析',
  },
  ko: {
    onDevice: '기기 내 엔진', onDeviceTitle: '컴퓨터의 수는 이 기기에서 계산해요. 인터넷 연결이 필요 없어요',
    loading: '엔진 불러오는 중… {pct}%', loadingNoPercent: '엔진 불러오는 중…',
    fallbackServer: '기기 내 엔진을 시작할 수 없어 서버 엔진이 둡니다.',
    fallbackEasy: '기기 내 엔진을 시작할 수 없고 오프라인 상태예요. 내장된 쉬운 봇과 둡니다.',
    fallbackGuest: '기기 내 엔진을 시작할 수 없어 내장된 쉬운 봇과 두고 있어요.',
    licence: '엔진: Stockfish {version} (GPLv3)', source: '소스 코드', licenceText: '라이선스',
    analysisOnDevice: '기기 내 분석',
  },
}

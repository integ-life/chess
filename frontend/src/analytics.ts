import { gtmEvent, gtmPage, internalVisit, startGtm, type GtmPage } from './gtm';

const measurementId = 'G-KD083M4PHC';
const GA_ROLLUP_ID = 'G-S3SWEL5RC8'; // shared integ.life all-sites rollup property
const productionHost = 'chess.integ.life';
const publicPaths = new Set(['/', '/engine-lab', '/course', '/course/foundation', '/course/mates', '/course/tactics', '/course/opening', '/course/middlegame', '/course/middlegame-plans', '/course/endgames', '/course/practice', '/play', '/explore', '/qipu-resources', '/changelog']);

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  integAnalyticsStarted?: boolean;
};

// Custom events for the public pages. Only these names and small enum / integer
// parameters are accepted: never a FEN, a move, a room code or a user id.
const EVENT_PARAMS = {
  play_start: { where: ['puzzle', 'board'] },
  puzzle_solved: { n: [1, 5], tries: [1, 3], hint: [0, 1] },
  done: { where: ['puzzle', 'board'], mode: ['bot', 'two', 'none'], res: ['win', 'loss', 'draw', 'set'] },
  deep: { mode: ['bot', 'two'] },
  signin_click: { from: ['hero', 'card', 'set_done', 'play_cta', 'game_end', 'deeplink', 'mate_card'] },
  portal_go: { to: ['play', 'home'], obj: ['hero', 'card', 'set_done', 'footer'] },
} as const;
export type AnalyticsEvent = keyof typeof EVENT_PARAMS;
type EventParams = Record<string, string | number>;
let sendEvent: ((name: AnalyticsEvent, params: EventParams) => void) | null = null;

export function cleanEventParams(name: AnalyticsEvent, params: EventParams): EventParams | null {
  const rules = EVENT_PARAMS[name] as Record<string, readonly (string | number)[]> | undefined;
  if (!rules) return null;
  const out: EventParams = {};
  for (const [key, value] of Object.entries(params)) {
    const rule = rules[key];
    if (!rule) return null;
    if (typeof rule[0] === 'number') {
      if (typeof value !== 'number' || !Number.isInteger(value) || value < (rule[0] as number) || value > (rule[1] as number)) return null;
    } else if (!rule.includes(value)) return null;
    out[key] = value;
  }
  return out;
}

/** Sends a custom event to the site and rollup properties; does nothing off the production host. */
export function trackEvent(name: AnalyticsEvent, params: EventParams = {}) {
  const clean = cleanEventParams(name, params);
  if (!clean || !sendEvent) return;
  sendEvent(name, clean);
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

/** Only the utm_* campaign params, in a fixed order; every other query param stays out of analytics. */
export function utmQuery(search: string) {
  const params = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const key of UTM_KEYS) if (params.has(key)) kept.set(key, params.get(key)!);
  const query = kept.toString();
  return query ? `?${query}` : '';
}

/** The referring site's origin (`https://www.google.com/`) when it is another host; '' for same-host or none. */
export function externalReferrer(referrer: string, hostname: string) {
  if (!referrer) return '';
  try {
    const url = new URL(referrer);
    return url.hostname === hostname || url.origin === 'null' ? '' : `${url.origin}/`;
  } catch {
    return '';
  }
}

export function analyticsPath(hash: string, pathname = '/') {
  const route = hash.replace(/^#/, '').split(/[?#]/, 1)[0];
  // The static guest page /play/ boots with an empty hash; report it as /play.
  if (!route && /^\/play\/?$/.test(pathname)) return '/play';
  const path = (route || '/').replace(/\/$/, '') || '/';
  if (/^\/(games|explore)\/[^/]+$/.test(path)) return `/${path.split('/')[1]}/:id`;
  return publicPaths.has(path) ? path : '/not-found';
}

export function startAnalytics(win: AnalyticsWindow = window) {
  if (win.location.hostname !== productionHost || win.top !== win.self || win.integAnalyticsStarted) return;
  // The owner's own devices (?internal=1 cookie, gtm.ts): no gtag, no container, no events at all.
  if (internalVisit(win)) return;
  win.integAnalyticsStarted = true;
  win.dataLayer = win.dataLayer || [];
  // The Google tag consumes the standard gtag Arguments command format.
  function gtag(..._args: unknown[]) { win.dataLayer!.push(arguments); }
  sendEvent = (name, params) => gtag('event', name, { ...params, send_to: [measurementId, GA_ROLLUP_ID] });
  gtag('js', new Date());
  gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  const pageLocation = (path: string) => `https://${productionHost}${path}${utmQuery(win.location.search)}`;
  let referrer = externalReferrer(win.document.referrer, win.location.hostname);
  const config = {
    send_page_view: false,
    page_location: pageLocation(analyticsPath(win.location.hash, win.location.pathname)),
    page_referrer: referrer,
    page_title: 'Integ Chess',
  };
  gtag('config', measurementId, config);
  gtag('config', GA_ROLLUP_ID, config);
  let previous = '';
  let first: GtmPage | null = null;
  const track = () => {
    const path = analyticsPath(win.location.hash, win.location.pathname);
    const routeKey = win.location.hash.split(/[?#]/).slice(1, 2)[0] || '/';
    if (routeKey === previous) return;
    previous = routeKey;
    // Only the first page_view of a page load carries the external referrer.
    const page = { page_location: pageLocation(path), page_referrer: referrer, page_title: 'Integ Chess' };
    referrer = '';
    gtag('set', page);
    gtag('event', 'page_view', { send_to: [measurementId, GA_ROLLUP_ID], ...page });
    // the family GTM container's universal events follow the current page (it never sends page_view itself)
    if (first) gtmPage(page);
    else first = page;
  };
  for (const method of ['pushState', 'replaceState'] as const) {
    const original = win.history[method];
    win.history[method] = function (...args: Parameters<History[typeof method]>) {
      original.apply(this, args);
      track();
    };
  }
  win.addEventListener('popstate', track);
  win.addEventListener('hashchange', track);
  track();
  const script = win.document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  win.document.head.append(script);
  // The family GTM container and the universal events (gtm.ts, shared file), with the same sanitized page fields.
  if (first) startGtm({ ga_id: measurementId, kind: 'game', ...(first as GtmPage) }, win);
}

// Family dictionary conversions (docs/261209-gtm-tracking-plan.md §2.2), forwarded by the GTM container.
// Fixed ids only: never a FEN, a move, a puzzle position or a user id. Silent until startGtm ran (production only).
export type GameItem = 'vs_ai' | 'two_player' | 'puzzle';
export type GameResult = 'win' | 'lose' | 'draw';

/** A real game or puzzle begins (the player's first move of it). */
export function gameStart(item: GameItem) {
  gtmEvent('game_start', { item });
}

/** A game or puzzle ends. result: the player's side (omitted when two people share the board); value: move count. */
export function gameComplete(item: GameItem, result?: GameResult, value?: number) {
  gtmEvent('game_complete', { item, result, value: value === undefined ? undefined : Math.max(0, Math.round(value)) });
}

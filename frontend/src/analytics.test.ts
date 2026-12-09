import { expect, it, vi } from 'vitest';
import { analyticsPath, cleanEventParams, externalReferrer, startAnalytics, trackEvent, utmQuery } from './analytics';
it('keeps chess routes useful without exposing games or OAuth parameters', () => {
  expect(analyticsPath('#/games/private-game?token=secret')).toBe('/games/:id');
  expect(analyticsPath('#/course/foundation')).toBe('/course/foundation');
  expect(analyticsPath('#/unknown-private-value')).toBe('/not-found');
});
it('does not initialize tracking on a preview', () => {
  const fake = { location: {hostname: 'localhost'} } as Window;
  startAnalytics(fake);
  expect('dataLayer' in fake).toBe(false);
});
it('configures the site and integ.life rollup properties and sends each page_view to both', () => {
  const listeners: Record<string, () => void> = {};
  const fake = {
    location: { hostname: 'chess.integ.life', hash: '#/play' },
    history: { pushState() {}, replaceState() {} },
    document: { createElement: () => ({}), head: { append() {} }, addEventListener() {} },
    setInterval: () => 0,
    addEventListener: (name: string, callback: () => void) => { listeners[name] = callback; },
  } as unknown as Window & { dataLayer: unknown[] };
  (fake as unknown as { top: unknown; self: unknown }).top = (fake as unknown as { self: unknown }).self = fake;
  startAnalytics(fake);
  const commands = fake.dataLayer.map(command => Array.from(command as ArrayLike<unknown>));
  const configs = commands.filter(command => command[0] === 'config');
  expect(configs.map(command => command[1])).toEqual(['G-KD083M4PHC', 'G-S3SWEL5RC8']);
  expect(configs.every(command => (command[2] as { send_page_view: boolean }).send_page_view === false)).toBe(true);
  const views = commands.filter(command => command[0] === 'event');
  expect(views).toHaveLength(1);
  expect((views[0][2] as { send_to: string[] }).send_to).toEqual(['G-KD083M4PHC', 'G-S3SWEL5RC8']);
});
it('reports the static guest page /play/ as /play and keeps / as /', () => {
  expect(analyticsPath('', '/play/')).toBe('/play');
  expect(analyticsPath('', '/')).toBe('/');
  expect(analyticsPath('#/', '/')).toBe('/');
  expect(analyticsPath('#/play', '/')).toBe('/play');
});
it('accepts only the listed custom events and small enum or integer parameters', () => {
  expect(cleanEventParams('puzzle_solved', { n: 5, tries: 3, hint: 0 })).toEqual({ n: 5, tries: 3, hint: 0 });
  expect(cleanEventParams('puzzle_solved', { n: 6 })).toBeNull();
  expect(cleanEventParams('done', { where: 'board', mode: 'bot', res: 'win' })).toEqual({ where: 'board', mode: 'bot', res: 'win' });
  expect(cleanEventParams('signin_click', { from: 'hero', fen: 'rnbqkbnr' })).toBeNull();
  expect(cleanEventParams('portal_go', { to: 'play', obj: 'room-ABCD' })).toBeNull();
  expect(cleanEventParams('nope' as never, {})).toBeNull();
});
it('sends custom events to both properties once analytics runs, and nothing before', () => {
  const fake = {
    location: { hostname: 'chess.integ.life', hash: '', pathname: '/play/' },
    history: { pushState() {}, replaceState() {} },
    document: { createElement: () => ({}), head: { append() {} }, addEventListener() {} },
    setInterval: () => 0,
    addEventListener: () => {},
  } as unknown as Window & { dataLayer: unknown[] };
  (fake as unknown as { top: unknown; self: unknown }).top = (fake as unknown as { self: unknown }).self = fake;
  startAnalytics(fake);
  const commands = () => fake.dataLayer.map(command => Array.from(command as ArrayLike<unknown>));
  const views = commands().filter(command => command[1] === 'page_view');
  expect(views).toHaveLength(1);
  expect((views[0][2] as { page_location: string }).page_location).toBe('https://chess.integ.life/play');
  trackEvent('play_start', { where: 'board' });
  trackEvent('play_start', { where: 'somewhere' });
  const events = commands().filter(command => command[0] === 'event' && command[1] !== 'page_view');
  expect(events).toEqual([['event', 'play_start', { where: 'board', send_to: ['G-KD083M4PHC', 'G-S3SWEL5RC8'] }]]);
});
it('keeps only utm params and sends an external referrer origin on the first page_view only', () => {
  expect(utmQuery('?foo=bar&utm_medium=test&utm_source=sitecheck')).toBe('?utm_source=sitecheck&utm_medium=test');
  expect(externalReferrer('https://www.google.com/search?q=x', 'chess.integ.life')).toBe('https://www.google.com/');
  expect(externalReferrer('https://chess.integ.life/#/play', 'chess.integ.life')).toBe('');
  expect(externalReferrer('', 'chess.integ.life')).toBe('');
  const listeners: Record<string, () => void> = {};
  const fake = {
    location: { hostname: 'chess.integ.life', hash: '#/play', pathname: '/', search: '?utm_source=sitecheck&foo=bar&utm_medium=test' },
    history: { pushState() {}, replaceState() {} },
    document: { referrer: 'https://www.google.com/search?q=x', createElement: () => ({}), head: { append() {} }, addEventListener() {} },
    setInterval: () => 0,
    addEventListener: (name: string, callback: () => void) => { listeners[name] = callback; },
  } as unknown as Window & { dataLayer: unknown[] };
  (fake as unknown as { top: unknown; self: unknown }).top = (fake as unknown as { self: unknown }).self = fake;
  startAnalytics(fake);
  Object.assign(fake.location, { hash: '#/explore', search: '' });
  listeners.hashchange();
  const commands = fake.dataLayer.map(command => Array.from(command as ArrayLike<unknown>));
  for (const config of commands.filter(command => command[0] === 'config')) {
    expect(config[2]).toMatchObject({ page_location: 'https://chess.integ.life/play?utm_source=sitecheck&utm_medium=test', page_referrer: 'https://www.google.com/' });
  }
  const views = commands.filter(command => command[1] === 'page_view').map(command => command[2]);
  expect(views).toEqual([
    expect.objectContaining({ page_location: 'https://chess.integ.life/play?utm_source=sitecheck&utm_medium=test', page_referrer: 'https://www.google.com/' }),
    expect.objectContaining({ page_location: 'https://chess.integ.life/explore', page_referrer: '' }),
  ]);
  expect(JSON.stringify(commands)).not.toContain('foo');
});

function prodWindow(extra: { search?: string; cookie?: string } = {}) {
  const fake = {
    location: { hostname: 'chess.integ.life', hash: '', pathname: '/play/', search: extra.search ?? '?utm_source=sitecheck&w=secret' },
    history: { pushState() {}, replaceState() {} },
    document: { cookie: extra.cookie ?? '', referrer: '', createElement: () => ({}), head: { append() {} }, addEventListener() {} },
    addEventListener: () => {},
    setInterval: () => 0,
  } as unknown as Window & { dataLayer: unknown[] };
  (fake as unknown as { top: unknown; self: unknown }).top = (fake as unknown as { self: unknown }).self = fake;
  return fake;
}

it('starts the family GTM container after the page_view, with the same sanitized page fields, and forwards game events', async () => {
  vi.resetModules();
  const a = await import('./analytics');
  const fake = prodWindow();
  a.gameStart('vs_ai'); // before analytics: silent
  a.startAnalytics(fake);
  const plain = fake.dataLayer.filter(entry => !(entry && typeof (entry as { length?: unknown }).length === 'number')) as Record<string, unknown>[];
  expect(plain[0]).toEqual({ event: 'integ_init', integ: expect.objectContaining({ ga_id: 'G-KD083M4PHC', kind: 'game', page_location: 'https://chess.integ.life/play?utm_source=sitecheck', page_title: 'Integ Chess', page_referrer: '' }) });
  a.gameStart('puzzle');
  a.gameComplete('vs_ai', 'lose', 23.4);
  const events = fake.dataLayer.filter(entry => (entry as { event?: string }).event === 'integ_event').map(entry => (entry as { integ_ev: unknown }).integ_ev);
  expect(events).toEqual([
    { name: 'game_start', item: 'puzzle', method: undefined, result: undefined, value: undefined },
    { name: 'game_complete', item: 'vs_ai', method: undefined, result: 'lose', value: 23 },
  ]);
  expect(JSON.stringify(fake.dataLayer)).not.toContain('secret');
});

it('sends nothing at all on an internal device (?internal=1 or the integ_internal cookie)', async () => {
  vi.resetModules();
  const a = await import('./analytics');
  const flagged = prodWindow({ search: '?internal=1' });
  a.startAnalytics(flagged);
  expect('dataLayer' in flagged).toBe(false);
  expect(flagged.document.cookie).toContain('integ_internal=1; Domain=.integ.life');
  const cookie = prodWindow({ search: '', cookie: 'x=1; integ_internal=1' });
  a.startAnalytics(cookie);
  expect('dataLayer' in cookie).toBe(false);
  a.trackEvent('play_start', { where: 'board' });
  a.gameStart('vs_ai');
  expect('dataLayer' in cookie).toBe(false);
});

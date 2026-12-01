import { expect, it } from 'vitest';
import { analyticsPath, startAnalytics } from './analytics';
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
    document: { createElement: () => ({}), head: { append() {} } },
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

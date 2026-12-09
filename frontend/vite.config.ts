import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const base = '/'
const swVersion = process.env.SW_VERSION ?? new Date().toISOString().replace(/[-:.TZ]/g, '')
const buildTime = process.env.BUILD_TIME ?? new Date().toISOString()
const appVersion = process.env.APP_VERSION ?? swVersion
const git = (...args: string[]) => execFileSync('git', args, { cwd: '..', encoding: 'utf8' }).trim()
const buildCommit = process.env.BUILD_COMMIT ?? git('rev-parse', 'HEAD')
const buildDirty = process.env.BUILD_DIRTY ? process.env.BUILD_DIRTY === 'true' : git('status', '--porcelain').length > 0
const buildVersion = process.env.BUILD_VERSION ?? `git-${buildCommit.slice(0, 12)}${buildDirty ? '-dirty' : ''}`

// https://vite.dev/config/
export default defineConfig({
  base,
  define: {
    __SW_VERSION__: JSON.stringify(swVersion),
    __APP_VERSION__: JSON.stringify(appVersion),
    __BUILD_TIME__: JSON.stringify(buildTime),
  },
  plugins: [
    {
      // The public landing block (static English text for / ) lives in landing/home.html;
      // scripts/prepare-gh-pages.mjs swaps in landing/play.html for /play/ and landing/notfound.html for 404.
      name: 'inject-landing',
      transformIndexHtml(html) {
        return html.replace('<!--landing-->', readFileSync(new URL('./landing/home.html', import.meta.url), 'utf8').trim())
      },
    },
    {
      name: 'emit-app-version',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'app-version.json',
          source: `${JSON.stringify({ version: appVersion, swVersion, buildTime })}\n`,
        })
        this.emitFile({
          type: 'asset',
          fileName: 'build-version.json',
          source: `${JSON.stringify({
            schema: 'integ.life/build-version/v1',
            repository: 'integ-life/chess',
            service: 'chess.integ.life',
            version: buildVersion,
            commit: buildCommit,
            builtAt: buildTime,
            dirty: buildDirty,
            uiVersion: JSON.parse(readFileSync(new URL('./node_modules/@integ-life/ui/package.json', import.meta.url), 'utf8')).version,
          }, null, 2)}\n`,
        })
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      filename: 'chess-pwa-worker.js',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'Integ Chess',
        short_name: 'Chess',
        description: 'Play chess against Stockfish or friends, review your games and learn, with offline play.',
        lang: 'en',
        theme_color: '#b45309',
        background_color: '#fffbeb',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'app-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // engine-lab/ is the old opt-in engine experiment (explicit size consent): never precached.
        globIgnores: ['**/app-version.json', '**/engine-lab/**'],
        // The on-device engine (public/stockfish/<version>/: ~28 KB js + 1.8 MB wasm, GPLv3 notice) IS
        // precached on purpose: games vs the computer must work offline after the first visit (2026-12-09).
        // Every visitor's service worker downloads it once in the background.
        globPatterns: ['**/*.{js,wasm,css,html}', 'stockfish/**/*.txt'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // 数据走 IndexedDB（本地优先），SW 只负责离线可用的 app shell；
        // /api/* 一律不缓存，离线时推演和批注继续使用本地库。
        // /play/ is its own document (guest board + its own metadata); never answer it with index.html.
        navigateFallbackDenylist: [/^\/api\//, /^\/play\//],
        runtimeCaching: [
          {
            // /play/ (guest board) is written after the precache manifest: keep the last copy for offline visits.
            urlPattern: ({ request, url }) => request.mode === 'navigate' && /^\/play\/?$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'chess-play-page',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 4 },
              // never visited while online under this worker: the precached app shell still boots (signed-in Play)
              // (runs in the service worker; typed loosely because this config compiles without DOM types)
              plugins: [{
                handlerDidError: async () => {
                  const cs = (globalThis as unknown as { caches: { match: (url: string, o: object) => Promise<Response | undefined> } }).caches
                  return (await cs.match('index.html', { ignoreSearch: true })) ?? (await cs.match('/index.html', { ignoreSearch: true }))
                },
              }],
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly',
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/app-version.json'),
            handler: 'NetworkOnly',
          },
          {
            // Move sounds (src/audio/clips, hashed): fetched after the first tap, then kept for offline games.
            urlPattern: ({ url }) => /\/assets\/[^/]+\.(?:ogg|mp3)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'chess-sounds',
              expiration: { maxEntries: 60, maxAgeSeconds: 365 * 24 * 60 * 60 },
            },
          },
          {
            // End-of-game voice lines (public/audio/moment, ?v=VOICE_REV): fetched lazily, then kept.
            urlPattern: ({ url }) => url.pathname.includes('/audio/moment/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'chess-moment-voice',
              expiration: { maxEntries: 40, maxAgeSeconds: 365 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})

/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />

/**
 * Offline support (issue #11). Scope, so nobody guesses: after one visit —
 * home, full search (index precached), copying anything search finds, and
 * any previously visited page (runtime cache-on-visit). NOT a goal:
 * precaching ~2,000 detail pages or 4,000+ SVGs. On a home screen, also the
 * pages listed in /saved-pages.json, in the visitor's language.
 *
 * Cache invalidation: `version` from $app/env changes on every build,
 * which renames the caches; activate deletes the old ones. Deploying a
 * change therefore wins within one navigation (navigations are
 * network-first) — no manual kill switch needed.
 */
// Deliberately NOT importing `files`: SvelteKit inlines the whole list into
// the bundle, and ours holds 4,000+ emoji SVG paths (~80 KB of text) that we
// would filter out anyway. The static files we precache are named here; if
// one is renamed, cache.addAll rejects and the install fails loudly in the
// offline Playwright spec.
// Kit 3: `$service-worker` is gone; its pieces live in $app/manifest
// (immutable asset URLs) and $app/env (build version).
import { immutable as build } from '$app/manifest';
import { version } from '$app/env';

const sw = self as unknown as ServiceWorkerGlobalScope;

const CACHE_PREFIX = 'emojie-';
const CACHE_NAME = `${CACHE_PREFIX}${version}`;

// App shell: the built JS/CSS graph plus hand-picked static files. Emoji
// SVGs stay cache-on-visit.
const shell = [
  // $app/manifest's `immutable` is Array<{ path }> with base-relative paths.
  ...build.map((entry) => `/${entry.path}`),
  '/site.webmanifest',
  '/fonts/figtree.woff2',
  '/favicon.svg',
  '/favicon.ico',
  '/favicon-32x32.png',
  '/favicon-16x16.png',
  '/logo.svg',
  '/android-chrome-192x192.png',
];
// Pages and data that make the offline scope work. 404.html is the SPA
// shell: offline, it can render any route whose data is already cached.
const PRECACHE_PAGES = [
  '/',
  '/offline/',
  '/ga/offline/',
  '/404.html',
  '/search-index.json',
  '/search-index.ga.json',
  '/days.json',
];

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll([...shell, ...PRECACHE_PAGES]))
      .then(() => sw.skipWaiting())
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
              .map((key) => caches.delete(key))
          )
        ),
      // Navigation preload: the browser starts the network fetch in parallel
      // with service-worker startup, so interception costs ~0 ms on repeat
      // visits instead of SW-boot + fetch in series (measured ~650 ms of LCP
      // on a 4x-throttled CPU without it).
      sw.registration.navigationPreload?.enable(),
    ]).then(() => sw.clients.claim())
  );
});

/**
 * A cache write that must survive the fetch event: waitUntil keeps the
 * worker alive until the put settles (otherwise the browser may kill it
 * right after respondWith resolves, losing the write), and a failed put
 * (e.g. storage quota) must never surface as an unhandled rejection.
 */
function putInBackground(event: FetchEvent, key: string | Request, response: Response): void {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.put(key, response))
      .catch(() => {})
  );
}

async function networkFirstNavigation(request: Request, event: FetchEvent): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);
  // Normalize away the query string (?utm_source=…) so a cached page is
  // found however the URL was decorated.
  const pageUrl = new URL(request.url);
  pageUrl.search = '';
  try {
    const response = (await event.preloadResponse) ?? (await fetch(request));
    // Cache-on-visit for successful navigations only. A 404 must never be
    // stored as that URL's content.
    if (response.ok) {
      putInBackground(event, pageUrl.href, response.clone());
    }
    return response;
  } catch {
    // Offline, in preference order (only ever reached on fetch FAILURE,
    // never on a 404 response):
    // 1. A hard-navigation-cached copy of this page.
    const cached = await cache.match(pageUrl.href, { ignoreSearch: true });
    if (cached) return cached;
    // 2. The SPA shell, when the route's data was cached by an earlier
    //    client-side visit — the router then renders the real page.
    const dataUrl = new URL('__data.json', pageUrl.href);
    if (await cache.match(dataUrl.href, { ignoreSearch: true })) {
      const shell = await cache.match('/404.html');
      if (shell) return shell;
    }
    // 3. The friendly offline page.
    const root = /^\/ga(\/|$)/.test(pageUrl.pathname) ? '/ga' : '';
    return (await cache.match(`${root}/offline/`)) ?? Response.error();
  }
}

async function staleWhileRevalidate(request: Request, event: FetchEvent): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) {
        putInBackground(event, request, response.clone());
      }
      return response;
    })
    .catch(() => undefined);
  // On a cache hit the response returns immediately; keep the worker alive
  // until the background refresh lands or the next generation never comes.
  event.waitUntil(refresh);
  return cached ?? (await refresh) ?? Response.error();
}

/** Fetch what is on the list and not here yet, a few at a time. */
async function save(locale: 'en' | 'ga'): Promise<void> {
  const cache = await caches.open(CACHE_NAME);
  const lists = await (await fetch('/saved-pages.json')).json();
  const queue: string[] = lists[locale] ?? [];
  const next = async (): Promise<void> => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      if (await cache.match(url)) continue;
      const response = await fetch(url).catch(() => undefined);
      if (response?.ok) await cache.put(url, response);
    }
  };
  await Promise.all([next(), next(), next(), next()]);
}

sw.addEventListener('message', (event) => {
  // Failing means being offline: the next launch tries again.
  if (event.data?.save) event.waitUntil(save(event.data.save).catch(() => {}));
});

async function cacheFirst(request: Request, event: FetchEvent): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);
  // The router adds a query to page data; the file is the same without it.
  const cached = await cache.match(request, { ignoreSearch: request.url.includes('__data.json') });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    putInBackground(event, request, response.clone());
  }
  return response;
}

sw.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Third-party requests (analytics, CDN fallback) pass through untouched.
  if (url.origin !== sw.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request, event));
    return;
  }

  if (
    url.pathname === '/search-index.json' ||
    url.pathname === '/search-index.ga.json' ||
    url.pathname.endsWith('.svg')
  ) {
    event.respondWith(staleWhileRevalidate(request, event));
    return;
  }

  event.respondWith(cacheFirst(request, event));
});

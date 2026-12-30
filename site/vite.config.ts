import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

/**
 * SvelteKit hashes the scripts it writes; the theme script in app.html is
 * ours to hash. Computed from the file, so editing it cannot break the page.
 */
const appHtml = readFileSync(new URL('./src/app.html', import.meta.url), 'utf8');
const inlineScripts = [...appHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  ([, code]) => `sha256-${createHash('sha256').update(code).digest('base64')}` as const
);

export default defineConfig({
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            // Everything the layout shares with the pages travels as one
            // file. Left alone it becomes some thirty small ones, each
            // paying for its own request and its own compression.
            codeSplitting: {
              groups: [
                // SvelteKit's entry stores the page's settings here before it
                // loads anything that reads them. Merged with the rest, the
                // version is read too early, every failed load looks like a
                // new release, and the page reloads for ever.
                {
                  name: 'boot',
                  test: /runtime\/client\/payload\.js|vite\/preload-helper/,
                  priority: 10,
                },
                { name: 'shared', minShareCount: 2 },
              ],
            },
          },
        },
      },
    },
  },
  plugins: [
    // SvelteKit 3: configuration lives here — svelte.config.js is gone.
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({
        // GitHub Pages serves 404.html (with a real 404 status) for unknown
        // paths. This is an SPA shell that boots the router and renders
        // +error.svelte. Do NOT create a /404 route: with trailingSlash
        // 'always' it would emit 404/index.html, which Pages ignores.
        fallback: '404.html',
      }),
      // The service worker answers any address with the offline page, so its
      // styles and scripts must not depend on how deep that address is.
      paths: { relative: false },
      // Delivered as a <meta> tag, because GitHub Pages cannot send headers.
      // That rules out frame-ancestors, which browsers ignore in a meta tag.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['none'],
          'script-src': ['self', ...inlineScripts, 'https://plausible.io'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'manifest-src': ['self'],
          'worker-src': ['self'],
          'connect-src': ['self', 'https://plausible.io'],
          'base-uri': ['none'],
          'form-action': ['self'],
          'object-src': ['none'],
        },
      },
      prerender: {
        handleHttpError: 'fail',
        handleMissingId: 'warn',
      },
    }),
  ],
  test: {
    include: ['src/**/*.{test,spec}.{js,ts}'],
    environment: 'node',
  },
});

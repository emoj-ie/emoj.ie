import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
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
      prerender: {
        handleHttpError: 'fail',
        handleMissingId: 'warn',
      },
      // Kit 3 removed the built-in $lib module in favour of #lib subpath
      // imports; the supported alias keeps the whole codebase unchanged.
      alias: { $lib: 'src/lib' },
    }),
  ],
  test: {
    include: ['src/**/*.{test,spec}.{js,ts}'],
    environment: 'node',
  },
});

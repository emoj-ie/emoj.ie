<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import Header from '#lib/components/Header.svelte';
  import Footer from '#lib/components/Footer.svelte';
  import Bar from '#lib/components/Bar.svelte';
  import BuilderTray from '#lib/components/BuilderTray.svelte';
  import { cycleTheme } from '#lib/state/theme.svelte';
  import { applyStyle } from '#lib/state/style.svelte';
  import { closeBar } from '#lib/state/bar.svelte';
  import { getPageEmoji } from '#lib/state/page-copy.svelte';
  import { copyEmoji } from '#lib/utils/copy';
  import { track } from '#lib/analytics';

  let { children } = $props();

  // Page-scope styling hook (.page-home, .page-detail, ...): the legacy CSS
  // targets these as ancestor selectors, so a wrapper div works in place of
  // the old body class.
  const bodyClass = $derived(page.data?.bodyClass ?? '');

  // Keyboard/SR users must not lose focus on client-side navigation
  // (issue #19): move it to the main landmark on route change. SvelteKit
  // does not do this for us. Initial load keeps the browser's default.
  onMount(() => {
    applyStyle();
    // PWA install event (#26) — typed listener; svelte:window lacks the attr.
    const onInstalled = () => track('install', {});
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  });

  afterNavigate((navigation) => {
    if (navigation.type === 'enter') return;
    closeBar();
    // The server hook sets <html lang> only at render time; the language
    // switcher navigates client-side, so screen readers would keep the old
    // pronunciation rules without this (issue #22 review).
    document.documentElement.lang = page.params?.lang === 'ga' ? 'ga' : 'en';
    const main = document.getElementById('main-content');
    if (main) {
      main.setAttribute('tabindex', '-1');
      // The router has already placed the page; focus must not move it.
      main.focus({ preventScroll: true });
    }
  });

  // Soft cross-fade between internal pages via the View Transitions API
  // (issue #17). Feature-detected; skipped under reduced motion.
  onNavigate((navigation) => {
    if (!document.startViewTransition) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  function isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  // Global keymap (issue #17): `/` focuses search, `t` cycles theme,
  // `c` copies the current detail page's emoji. All lightweight — no long
  // tasks, nothing async before clipboard writes.
  function handleGlobalKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;

    if (event.key === '/') {
      event.preventDefault();
      document.querySelector<HTMLInputElement>('.search-island input[type="search"]')?.focus();
    } else if (event.key === 't') {
      cycleTheme();
    } else if (event.key === 'c') {
      const entry = getPageEmoji();
      if (entry) copyEmoji(entry, 'detail');
    }
  }
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<div class={bodyClass} style="display: contents">
  <Header />
  {@render children()}
  <Footer />
  <BuilderTray />
  <Bar />
</div>

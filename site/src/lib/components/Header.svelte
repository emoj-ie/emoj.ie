<script lang="ts">
  /**
   * Site header with logo badge, wordmark, Search, and ThemeSwitcher.
   * Port of astro-site Header.astro.
   */
  import Search from './Search.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam, type Locale } from '$lib/i18n/messages';

  const locale = $derived(localeFromParam(page.params.lang) as Locale);
  // Same page in the other locale when a counterpart exists, else that
  // locale's home (issue #22 — no auto-detection redirects).
  const altHref = $derived(
    (page.data?.altPath as string | undefined) ?? (locale === 'en' ? '/ga/' : '/')
  );
  import { builderState, toggleBuilder } from '$lib/state/builder.svelte';

  const builder = builderState();
</script>

<a href="#main-content" class="skip-link">{t(locale, 'skipToContent')}</a>

<header class="header">
  <div class="header-container">
    <a href="/" class="logo" aria-label="emoj.ie home">
      <span class="logo-badge">
        <img class="logo-emoji" src="/assets/emoji/base/1F600.svg" alt="" width="26" height="26" />
        <span class="logo-emoji-fallback" aria-hidden="true"></span>
      </span>
      <span class="logo-wordmark">emoj.ie</span>
    </a>

    <Search />
    <a class="locale-switch" href={altHref} lang={locale === 'en' ? 'ga' : 'en'}>
      {t(locale, 'localeSwitchLabel')}
    </a>
    <button
      type="button"
      class="builder-toggle"
      class:active={builder.active}
      aria-pressed={builder.active}
      onclick={toggleBuilder}
    >
      <span aria-hidden="true">🧺</span> Build
    </button>
    <ThemeSwitcher />
  </div>
</header>

<style>
  .locale-switch {
    padding: 0.4rem 0.6rem;
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--text-body);
    text-decoration: none;
    border-radius: var(--radius-chip, 14px);
    min-height: var(--touch-min, 56px);
    display: inline-flex;
    align-items: center;
  }

  .locale-switch:hover {
    text-decoration: underline;
  }

  .builder-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.4rem 0.7rem;
    font: inherit;
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--text-body);
    background: var(--bg-elevated);
    border: 2px solid var(--border-soft);
    border-radius: var(--radius-chip, 14px);
    cursor: pointer;
    min-height: var(--touch-min, 56px);
  }

  .builder-toggle.active {
    border-color: var(--pop-mint, #3ec6a8);
    background: var(--bg-success, var(--bg-elevated));
  }
</style>

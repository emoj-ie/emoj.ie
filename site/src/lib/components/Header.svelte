<script lang="ts">
  /**
   * Site header with logo, Search, locale switch, builder and theme controls.
   */
  import Search from './Search.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam, type Locale } from '#lib/i18n/messages';

  const locale = $derived(localeFromParam(page.params.lang) as Locale);
  // Same page in the other locale when a counterpart exists, else that
  // locale's home (issue #22 — no auto-detection redirects).
  const altHref = $derived(
    (page.data?.altPath as string | undefined) ?? (locale === 'en' ? '/ga/' : '/')
  );
  import { builderState, toggleBuilder } from '#lib/state/builder.svelte';

  const builder = builderState();
</script>

<a href="#main-content" class="skip-link">{t(locale, 'skipToContent')}</a>

<header class="header">
  <div class="header-container">
    <a href="/" class="logo" aria-label="emoj.ie home">
      <span class="icon"></span>
      emoj.ie
    </a>

    <Search />
    <a
      class="locale-switch header-btn hit-target"
      href={altHref}
      lang={locale === 'en' ? 'ga' : 'en'}
    >
      {t(locale, 'localeSwitchLabel')}
    </a>
    <button
      type="button"
      class={['builder-toggle header-btn hit-target', { active: builder.active }]}
      title="Build a string of emoji"
      aria-pressed={builder.active}
      onclick={toggleBuilder}
    >
      <span class="icon"></span><span class="builder-label">Build</span>
    </button>
    <ThemeSwitcher />
  </div>
</header>

<style>
  .header {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--band);
    color: var(--band-ink);
  }

  .header-container {
    max-width: calc(var(--main-max) + 2 * var(--gutter));
    margin: 0 auto;
    padding: 0.6rem var(--gutter);
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .logo {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: var(--touch-min);
    margin-inline-end: auto;
    color: inherit;
    font-size: 1.55rem;
    font-weight: 900;
    letter-spacing: -0.045em;
    text-decoration: none;
  }

  /* A solid smile: the face is cut out, so the band colour shows through. */
  .logo .icon {
    width: 34px;
    height: 34px;
    background: var(--logo);
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 34'%3E%3Cpath fill-rule='evenodd' d='M17 0a17 17 0 1 0 0 34 17 17 0 0 0 0-34ZM11.500 8.500a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400Zm11 0a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400ZM7.500 18.500h19a9.500 9.500 0 0 1-19 0Z'/%3E%3C/svg%3E");
  }

  .header-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-width: 48px;
    height: 48px;
    padding: 0 0.6rem;
    border: 0;
    border-radius: 16px;
    background: none;
    color: inherit;
    font: 700 0.95rem var(--font-body);
    text-decoration: none;
    cursor: pointer;
  }

  .header-btn:hover,
  .builder-toggle.active {
    background: var(--field);
  }

  .builder-toggle .icon {
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='13' height='13' rx='4'/%3E%3Cpath d='M20 9v7a4 4 0 0 1-4 4H9M9.500 6.500v6M6.500 9.500h6'/%3E%3C/svg%3E");
  }

  /* Phones: identity and controls on one row, search on its own full-width
     row. Only the search row stays pinned while scrolling. */
  @media (max-width: 719px) {
    .header {
      top: -60px;
    }

    .header-container {
      flex-wrap: wrap;
      gap: 0 0.15rem;
      padding-top: 0.25rem;
    }

    .header-container > :global(.search-island) {
      order: 1;
      flex: 1 0 100%;
      margin-top: 0.35rem;
    }

    .builder-label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }

  @media (max-width: 359px) {
    .logo {
      font-size: 1.3rem;
      gap: 0.35rem;
    }

    .header-btn {
      min-width: 44px;
      padding: 0 0.35rem;
    }
  }

  @media (max-width: 719px) and (max-height: 540px) {
    .header {
      position: static;
    }
  }
</style>

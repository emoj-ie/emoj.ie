<script lang="ts">
  /**
   * Site header with logo badge, wordmark, Search, and ThemeSwitcher.
   * Port of astro-site Header.astro.
   */
  import Search from './Search.svelte';
  import ThemeSwitcher from './ThemeSwitcher.svelte';
  import { builderState, toggleBuilder } from '$lib/state/builder.svelte';

  const builder = builderState();
</script>

<a href="#main-content" class="skip-link">Skip To Main Content</a>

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
    min-height: 44px;
  }

  .builder-toggle.active {
    border-color: var(--pop-mint, #3ec6a8);
    background: var(--bg-success, var(--bg-elevated));
  }
</style>

<script lang="ts">
  import Search from './Search.svelte';
  import Icon from './Icon.svelte';
  import Menu from './Menu.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam } from '#lib/i18n/messages';
  import { builderState, toggleBuilder } from '#lib/state/builder.svelte';
  import { cycleTheme } from '#lib/state/theme.svelte';

  const locale = $derived(localeFromParam(page.params.lang));
  const prefix = $derived(locale === 'ga' ? '/ga' : '');
  // Same page in the other language when there is one, else that language's
  // home (issue #22 — no auto-detection redirects).
  const altHref = $derived(
    (page.data?.altPath as string | undefined) ?? (locale === 'en' ? '/ga/' : '/')
  );
  const builder = builderState();
  let menu: { open: () => void } | undefined = $state();
</script>

<a href="#main-content" class="skip-link">{t(locale, 'skipToContent')}</a>

<header class="top header-container">
  <a href="{prefix}/" class="logo" aria-label="emoj.ie home"><Icon name="face" /><b>emoj.ie</b></a>
  <Search />
  <nav class="links" aria-label={t(locale, 'menu')}>
    <a href="{prefix}/categories/">{t(locale, 'categories')}</a>
    {#if locale === 'en'}<a href="/collections/">{t(locale, 'collectionsTitle')}</a>{/if}
    <a href="{prefix}/new/">{t(locale, 'whatsNew')}</a>
    {#if locale === 'en'}<a href="/compare/">{t(locale, 'compare')}</a>{/if}
    <a class="locale-switch" href={altHref} lang={locale === 'en' ? 'ga' : 'en'}
      >{t(locale, 'localeSwitchLabel')}</a
    >
    <button class="builder-toggle" aria-pressed={builder.active} onclick={toggleBuilder}
      >{t(locale, 'builder')}</button
    >
    <button class="theme-btn" aria-label={t(locale, 'theme')} onclick={cycleTheme}
      ><Icon name="half" /></button
    >
  </nav>
  <button
    class="burger"
    aria-label={t(locale, 'menu')}
    aria-haspopup="dialog"
    data-count={builder.active ? builder.items.length : undefined}
    onclick={() => menu?.open()}><Icon name="menu" /></button
  >
</header>

<Menu bind:this={menu} {locale} {altHref} />

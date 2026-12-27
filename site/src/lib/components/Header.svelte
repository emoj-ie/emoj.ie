<script lang="ts">
  import Search from './Search.svelte';
  import Icon from './Icon.svelte';
  import Menu from './Menu.svelte';
  import StylePicker from './StylePicker.svelte';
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
  let picking = $state(false);
  let menu: { open: () => void } | undefined = $state();
</script>

<a href="#main-content" class="skip-link">{t(locale, 'skipToContent')}</a>

<header class="top header-container">
  <a href="{prefix}/" class="logo" aria-label="emoj.ie home"><Icon name="face" /><b>emoj.ie</b></a>
  <Search />
  <nav class="links" aria-label={t(locale, 'menu')}>
    <a href="{prefix}/categories/">{t(locale, 'categories')}</a>
    <a class="wide" href="{prefix}/collections/">{t(locale, 'collectionsTitle')}</a>
    <a href="{prefix}/new/">{t(locale, 'whatsNew')}</a>
    <a class="wide" href="{prefix}/compare/">{t(locale, 'compare')}</a>
    <a
      class="locale-switch"
      href={altHref}
      data-sveltekit-reset="false"
      lang={locale === 'en' ? 'ga' : 'en'}>{t(locale, 'localeSwitchLabel')}</a
    >
    <button class="builder-toggle" aria-pressed={builder.active} onclick={toggleBuilder}
      >{t(locale, 'builder')}</button
    >
    <button
      class="style-btn"
      aria-label={t(locale, 'emojiStyle')}
      popovertarget="style-pop"
      onclick={() => (picking = true)}><span class="e" aria-hidden="true">😀</span></button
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

<div id="style-pop" popover>
  {#if picking}<StylePicker {locale} id="pop-style" />{/if}
</div>

<Menu bind:this={menu} {locale} {altHref} />

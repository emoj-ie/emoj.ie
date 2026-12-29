<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import Icon from './Icon.svelte';
  import StylePicker from './StylePicker.svelte';
  import { t, type Locale } from '#lib/i18n/messages';
  import { builderState, toggleBuilder } from '#lib/state/builder.svelte';
  import { askToInstall, howToInstall } from '#lib/state/install.svelte';
  import { getTheme, setTheme } from '#lib/state/theme.svelte';
  import { getSkinTone, setSkinTone } from '#lib/state/skin-tone.svelte';
  import { getCopyMode, setCopyMode } from '#lib/state/copy-mode.svelte';
  import { applySkinTone, toneModifierFrom } from '#lib/utils/skin-tone-apply';

  let { locale, altHref }: { locale: Locale; altHref: string } = $props();

  const builder = builderState();
  const prefix = $derived(locale === 'ga' ? '/ga' : '');
  let dialog: HTMLDialogElement | undefined = $state();
  // The closed menu is empty: it costs the page nothing until it is asked for.
  let opened = $state(false);
  const install = $derived(opened ? howToInstall() : '');
  let told = $state(false);

  export function open() {
    opened = true;
    dialog?.showModal();
  }
  const close = () => dialog?.close();
  afterNavigate(close);

  const links = [
    ['categories', '/categories/', '🗂️', 'people-body'],
    ['collectionsTitle', '/collections/', '🎁', 'smileys-emotion'],
    ['whatsNew', '/new/', '✨', 'food-drink'],
    ['combinations', '/emoji-combinations/', '💕', 'smileys-emotion'],
    ['messages', '/emoji-messages/', '💬', 'travel-places'],
    ['textFaces', '/text-faces/', '🤷', 'flags'],
    ['textSymbols', '/text-symbols/', '⭐', 'symbols'],
    ['byColour', '/emoji-by-colour/', '🎨', 'home'],
    ['emojiMeanings', '/emoji-meanings/', '🤔', 'animals-nature'],
    ['howToType', '/how-to-type-emoji/', '⌨️', 'objects'],
    ['compare', '/compare/', '⚖️', 'activities'],
    ['favourites', '/favourites/', '💛', 'travel-places'],
  ] as const;

  const THEMES = [
    ['light', 'themeLight'],
    ['dark', 'themeDark'],
    ['system', 'themeAuto'],
  ] as const;
  const TONES = ['', '1f3fb', '1f3fc', '1f3fd', '1f3fe', '1f3ff'];
  const MODES = [
    ['emoji', '😀', 'Emoji'],
    ['unicode', 'U+', 'Unicode'],
    ['html', '&#x', 'HTML'],
    ['shortcode', ':abc:', 'Shortcode'],
  ] as const;
</script>

<dialog
  bind:this={dialog}
  aria-label={t(locale, 'menu')}
  onclick={(e) => e.target === dialog && close()}
>
  {#if opened}
    <div class="mh">
      <a class="logo" href="{prefix}/" aria-label="emoj.ie home"
        ><Icon name="face" /><b>emoj.ie</b></a
      >
      <button aria-label={t(locale, 'close')} onclick={close}><Icon name="close" /></button>
    </div>
    <nav class="mg" aria-label={t(locale, 'menu')}>
      {#each links as [label, href, glyph, world] (href)}
        <a class="blk w-{world}" href="{prefix}{href}"
          ><b>{t(locale, label)}</b><span class="e" aria-hidden="true">{glyph}</span></a
        >
      {/each}
      <button
        class="blk w-objects"
        aria-pressed={builder.active}
        onclick={() => {
          toggleBuilder();
          close();
        }}><b>{t(locale, 'builder')}</b><span class="e" aria-hidden="true">🧱</span></button
      >
    </nav>
    {#if install}
      <button
        class="inst"
        aria-expanded={install === 'ask' ? undefined : told}
        onclick={() => (install === 'ask' ? askToInstall() : (told = !told))}
        >{t(locale, 'install')}<Icon name="save" /></button
      >
      {#if told && install !== 'ask'}
        <p class="how">{t(locale, install === 'ios' ? 'installIos' : 'installMenu')}</p>
      {/if}
    {/if}
    <div class="set">
      <h2 id="set-lang">{t(locale, 'language')}</h2>
      <div class="seg" role="group" aria-labelledby="set-lang">
        <a
          href={locale === 'en' ? undefined : altHref}
          data-sveltekit-reset="false"
          aria-current={locale === 'en'}
          lang="en">English</a
        >
        <a
          href={locale === 'ga' ? undefined : altHref}
          data-sveltekit-reset="false"
          aria-current={locale === 'ga'}
          lang="ga">Gaeilge</a
        >
      </div>
      <h2 id="set-theme">{t(locale, 'theme')}</h2>
      <div class="seg" role="group" aria-labelledby="set-theme">
        {#each THEMES as [value, label] (value)}
          <button aria-pressed={getTheme() === value} onclick={() => setTheme(value)}
            >{t(locale, label)}</button
          >
        {/each}
      </div>
      <StylePicker {locale} id="set-style" />
      <h2 id="set-tone">{t(locale, 'skinTone')}</h2>
      <div class="seg" role="group" aria-labelledby="set-tone">
        {#each TONES as tone, i (tone)}
          <button
            class="e"
            aria-label="{t(locale, 'skinTone')} {i}"
            aria-pressed={toneModifierFrom(getSkinTone()) === tone}
            onclick={() => setSkinTone(tone)}>{applySkinTone('👋', tone)}</button
          >
        {/each}
      </div>
      <h2 id="set-mode">{t(locale, 'copy')}</h2>
      <div class="seg" role="group" aria-labelledby="set-mode">
        {#each MODES as [mode, sample, label] (mode)}
          <button
            class="mode-option"
            aria-label="{sample} {label}"
            aria-pressed={getCopyMode() === mode}
            onclick={() => setCopyMode(mode)}>{sample}</button
          >
        {/each}
      </div>
    </div>
    <a class="mf" href="{prefix}/about/licensing/">{t(locale, 'licensing')}</a>
  {/if}
</dialog>

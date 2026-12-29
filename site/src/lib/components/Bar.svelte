<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { emojiRow } from '#lib/utils/combine-link';
  import { closeBar, getBar } from '#lib/state/bar.svelte';
  import { addToBuilder, builderState, fillBuilder, openBuilder } from '#lib/state/builder.svelte';
  import { getSkinTone, setSkinTone } from '#lib/state/skin-tone.svelte';
  import { applySkinTone, canTone } from '#lib/utils/skin-tone-apply';
  import { returnFocus } from '#lib/utils/tap';
  import { tick } from 'svelte';
  import { copyEmoji } from '#lib/utils/copy';
  import { t, localeFromParam } from '#lib/i18n/messages';
  import { shareLink } from '#lib/state/share-link.svelte';
  import { shareText } from '#lib/utils/share';
  import EmojiImage from './EmojiImage.svelte';
  import Icon from './Icon.svelte';

  const locale = $derived(localeFromParam(page.params.lang));
  const builder = builderState();
  const bar = $derived(getBar());
  const copied = $derived(bar.copied);
  const row = $derived(emojiRow(bar.text));
  const shown = $derived(
    !copied ? '' : copied.exact ? copied.emoji : applySkinTone(copied.emoji, getSkinTone())
  );

  const TONES = ['', '1f3fb', '1f3fc', '1f3fd', '1f3fe', '1f3ff'];
  let toneToggle = $state<HTMLElement>();
  let tonesFor = $state('');
  const tonesOpen = $derived(!!copied && tonesFor === copied.hexLower);

  function pickTone(tone: string) {
    if (!copied) return;
    setSkinTone(tone);
    copyEmoji({ ...copied, exact: false }, 'grid');
    tonesFor = '';
    toneToggle?.focus();
  }

  function startBuilding() {
    if (!copied) return;
    const first = shown;
    openBuilder();
    addToBuilder(first);
    // This bar is gone now; the tray in its place takes the keyboard.
    tick().then(() => document.querySelector<HTMLElement>('.tray .go')?.focus());
  }

  /** Carry on from the combination that was copied. */
  function combine() {
    fillBuilder(row);
    goto(`${locale === 'ga' ? '/ga' : ''}/combine/`);
  }

  function close() {
    closeBar();
    returnFocus();
  }
</script>

<!-- Always present, so screen readers hear every copy. -->
<p class="sr copy-toast-region" aria-live="polite">{bar.message}</p>

{#if bar.message && !builder.active}
  <div class="bar w-{copied?.world ?? 'home'}">
    {#if copied}
      {#if tonesOpen}
        <div class="tones" role="group" aria-label={t(locale, 'skinTone')}>
          {#each TONES as tone (tone)}
            <button
              class="e"
              aria-label="{t(locale, 'skinTone')} {tone ? TONES.indexOf(tone) : 0}"
              onclick={() => pickTone(tone)}>{applySkinTone(copied.emoji, tone)}</button
            >
          {/each}
        </div>
      {/if}
      <span class="g e" aria-hidden="true"
        >{#if copied.picture}<EmojiImage
            hex={copied.hexLower}
            emoji={copied.emoji}
          />{:else}{shown}{/if}</span
      >
      <p class="x">
        <b>{t(locale, 'copied')}</b>
        <span>{bar.value === shown ? copied.name : bar.value}</span>
      </p>
      {#if copied.href}<a href={copied.href}>{t(locale, 'details')}</a>{/if}
      {#if canTone(copied.emoji)}
        <button
          aria-label={t(locale, 'skinTone')}
          bind:this={toneToggle}
          aria-expanded={tonesOpen}
          onclick={() => (tonesFor = tonesOpen ? '' : copied.hexLower)}
          ><span class="swatch"></span></button
        >
      {/if}
      <button aria-label={t(locale, 'addToBuilder')} onclick={startBuilding}
        ><Icon name="plus" /></button
      >
    {:else}
      {#if row.length}
        <p class="x"><b>{t(locale, 'copied')}</b><span class="row">{bar.text}</span></p>
        <button aria-label={t(locale, 'addToBuilder')} onclick={combine}
          >{t(locale, 'builder')}</button
        >
      {:else}
        <p class="x"><b>{bar.message}</b></p>
      {/if}
      {#if bar.text}
        <button
          class="share"
          aria-label={t(locale, 'share')}
          onclick={() =>
            shareText(bar.text, shareLink.on ? `https://emoj.ie${page.url.pathname}` : '')}
          ><Icon name="share" />{#if !row.length}{t(locale, 'share')}{/if}</button
        >
      {/if}
    {/if}
    <button aria-label={t(locale, 'close')} onclick={close}><Icon name="close" /></button>
  </div>
{/if}

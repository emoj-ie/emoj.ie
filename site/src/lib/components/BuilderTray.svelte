<script lang="ts">
  /**
   * Builder tray (issue #21): the string so far, with keyboard-complete
   * reorder and remove, and a synchronous Copy all. It takes the place of
   * the copy bar while it is open. On its own page it is the `stage`: larger,
   * under the header, and always there.
   */
  import {
    builderState,
    removeFromBuilder,
    moveInBuilder,
    clearBuilder,
    closeBuilder,
  } from '#lib/state/builder.svelte';
  import { copyBlockedMessage, copyText, writeClipboard } from '#lib/utils/copy';
  import { track, bucketCount } from '#lib/analytics';
  import { getBar, showMessage } from '#lib/state/bar.svelte';
  import { page } from '$app/state';
  import { returnFocus } from '#lib/utils/tap';
  import { t, localeFromParam } from '#lib/i18n/messages';
  import { shareLink } from '#lib/state/share-link.svelte';
  import { combineLink } from '#lib/utils/combine-link';
  import { shareText } from '#lib/utils/share';
  import Icon from './Icon.svelte';

  let { stage = false }: { stage?: boolean } = $props();

  const builder = builderState();
  // The page was built with nothing in it; what was kept comes in after.
  let ready = $state(false);
  $effect(() => {
    ready = true;
  });
  const items = $derived(ready ? builder.items : []);
  const locale = $derived(localeFromParam(page.params.lang));
  const link = $derived(combineLink(items, locale));

  let trayEl = $state<HTMLElement | null>(null);
  let done = $state(false);

  // Keep the newest emoji in view as the string grows.
  $effect(() => {
    const last = trayEl?.querySelector('.builder-items');
    if (builder.items.length && last) last.scrollLeft = last.scrollWidth;
  });

  function copyAll() {
    if (builder.items.length === 0) return;
    // Safari rule: string built + write issued synchronously in the gesture.
    const value = builder.items.join('');
    const count = builder.items.length;
    const written = writeClipboard(value);
    written.then((ok) => {
      // KPI only on a confirmed copy (#26/#69).
      if (ok) track('builder-copy', { count: bucketCount(count) });
      showMessage(ok ? `${t(locale, 'copied')} ${count} emoji` : copyBlockedMessage());
      // The button itself says so too: the bar is hidden while building.
      done = ok;
      setTimeout(() => (done = false), 1500);
    });
  }

  function focusItem(index: number) {
    const buttons = trayEl?.querySelectorAll<HTMLButtonElement>('.builder-item');
    // Nothing left to stand on: the way out is the one button still in use.
    if (!buttons?.length) trayEl?.querySelector<HTMLElement>('.shut')?.focus();
    else buttons[Math.max(0, Math.min(index, buttons.length - 1))].focus();
  }

  /** The control just used may go away or switch off; do not strand focus. */
  function remove(index: number) {
    removeFromBuilder(index);
    requestAnimationFrame(() => focusItem(index));
  }

  function clear() {
    clearBuilder();
    requestAnimationFrame(() => focusItem(0));
  }

  function close() {
    closeBuilder();
    returnFocus();
  }

  function onItemKeydown(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      event.preventDefault();
      if (event.shiftKey) {
        const next = moveInBuilder(index, delta as -1 | 1);
        // Re-focus the moved item at its new position after the DOM updates.
        requestAnimationFrame(() => focusItem(next));
      } else {
        focusItem(index + delta);
      }
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      remove(index);
    }
  }
</script>

{#if stage || builder.active}
  <div
    class={stage ? 'combiner' : 'tray'}
    role="toolbar"
    aria-label={t(locale, 'builderTray')}
    bind:this={trayEl}
  >
    {#if items.length === 0}
      <p class="builder-empty">{getBar().message || t(locale, 'builderEmpty')}</p>
    {:else}
      {#if getBar().message}<p class="builder-note">{getBar().message}</p>{/if}
      <div class="builder-items">
        {#each items as item, i (i)}
          <button
            class="builder-item e"
            aria-label="{item} {i + 1}/{items.length}. {t(locale, 'builderItem')}"
            onclick={() => remove(i)}
            onkeydown={(e) => onItemKeydown(e, i)}>{item}</button
          >
        {/each}
      </div>
    {/if}
    <div class="builder-actions">
      <button class="go" disabled={items.length === 0} onclick={copyAll}
        >{t(locale, done ? 'copied' : 'copyAll')}</button
      >
      <button
        class="share"
        disabled={items.length === 0}
        aria-label={t(locale, 'share')}
        onclick={() => shareText(items.join(''), shareLink.on ? link : '')}
        ><Icon name="share" /></button
      >
      <button class="link" disabled={items.length === 0} onclick={() => copyText(link, 'builder')}
        >{t(locale, 'copyLink')}</button
      >
      <button
        disabled={items.length === 0}
        aria-label={t(locale, 'undo')}
        onclick={() => removeFromBuilder(items.length - 1)}><Icon name="undo" /></button
      >
      <button disabled={items.length === 0} onclick={clear}>{t(locale, 'clear')}</button>
      {#if !stage}
        <button class="shut" aria-label={t(locale, 'close')} onclick={close}
          ><Icon name="close" /></button
        >
      {/if}
    </div>
  </div>
{/if}

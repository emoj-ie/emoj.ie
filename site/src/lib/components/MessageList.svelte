<script lang="ts">
  /**
   * Whole messages you tap to copy. On a phone each can go straight to an app through the share menu.
   */
  import FlagText from './FlagText.svelte';
  import Icon from './Icon.svelte';
  import { t, type Locale } from '#lib/i18n/messages';
  import { copyText } from '#lib/utils/copy';
  import { shareText } from '#lib/utils/share';

  let {
    items,
    locale,
    link = '',
  }: {
    items: string[];
    locale: Locale;
    /** Goes with a shared message; nothing does without one. */
    link?: string;
  } = $props();
  let last = $state('');

  async function copy(text: string) {
    if (await copyText(text, 'grid')) last = text;
  }
</script>

<div class="messages">
  {#each items as text (text)}
    <div>
      <button class={['say', { ok: last === text }]} onclick={() => copy(text)}
        ><span><FlagText {text} /></span></button
      >
      <button
        class="share"
        aria-label="{t(locale, 'share')}: {text}"
        onclick={() => shareText(text, link)}><Icon name="share" /></button
      >
    </div>
  {/each}
</div>

<style>
  .messages {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .messages > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    box-shadow: inset -1px -1px 0 var(--line);
  }
  /* Decided by the device, not by a script, so nothing moves on arrival. */
  .share {
    display: none;
  }
  @media (hover: none) and (pointer: coarse) {
    .messages > div {
      grid-template-columns: minmax(0, 1fr) 60px;
    }
    .share {
      display: grid;
      place-items: center;
    }
    .share :global(svg) {
      width: 22px;
      height: 22px;
    }
  }
  .say {
    display: grid;
    align-content: center;
    min-height: 68px;
    padding: 12px var(--g);
    font-size: 1.1875rem;
    font-weight: 600;
    line-height: 1.3;
    text-align: left;
    text-wrap: pretty;
  }
  span :global(img) {
    display: inline-block;
    width: 1.3em;
    height: 1.3em;
    vertical-align: -0.3em;
  }
  button:hover {
    background: var(--tint);
    color: var(--fg);
  }
  .ok,
  button:active {
    background: var(--sun);
    color: var(--ink);
  }
  @media (width >= 640px) {
    .messages {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (width >= 1000px) {
    .messages {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .say {
      min-height: 96px;
      font-size: 1.3125rem;
    }
  }
</style>

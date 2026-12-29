<script lang="ts">
  /** Whole messages you tap to copy, with a translation under them if there is one. */
  import FlagText from './FlagText.svelte';
  import type { Locale } from '#lib/i18n/messages';
  import { copyText } from '#lib/utils/copy';

  let { items, lang }: { items: [string, string?][]; lang: Locale } = $props();
  let last = $state('');

  async function copy(text: string) {
    if (await copyText(text, 'grid')) last = text;
  }
</script>

<div class="messages">
  {#each items as [text, said] (text)}
    <button class={{ ok: last === text }} onclick={() => copy(text)}
      ><span {lang}><FlagText {text} /></span>{#if said}<small lang="en">{said}</small>{/if}</button
    >
  {/each}
</div>

<style>
  .messages {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  button {
    display: grid;
    align-content: center;
    gap: 3px;
    min-height: 68px;
    padding: 12px var(--g);
    box-shadow: inset -1px -1px 0 var(--line);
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
  small {
    font-size: 0.9375rem;
    font-weight: 500;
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
    button {
      min-height: 96px;
      font-size: 1.3125rem;
    }
  }
</style>

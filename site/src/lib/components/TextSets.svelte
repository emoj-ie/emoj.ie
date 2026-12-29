<script lang="ts">
  /** Text you tap to copy, in named sets. Used by text faces, symbols and combinations. */
  import FlagText from '#lib/components/FlagText.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { leftover } from '#lib/data/fit';
  import type { Locale } from '#lib/i18n/messages';
  import { addToBuilder, isBuilderActive } from '#lib/state/builder.svelte';
  import { emojiRow } from '#lib/utils/combine-link';
  import { copyText } from '#lib/utils/copy';

  let {
    sets,
    locale,
    square = false,
    even = false,
    end,
  }: {
    /** With `href`, the heading links to the page for that set. */
    sets: { id: string; name: string; href?: string; items: [string, string?][] }[];
    locale: Locale;
    /** One character to a cell, in even columns. */
    square?: boolean;
    /** A few emoji to a cell, in even columns. */
    even?: boolean;
    /** A link that closes the last row of an even set. */
    end?: { text: string; name: string; href: string };
  } = $props();

  let last = $state('');

  async function copy(text: string) {
    // As with any emoji: while combining, a tap adds.
    const row = isBuilderActive() ? emojiRow(text) : [];
    if (row.length) {
      row.every(addToBuilder);
      last = text;
      return;
    }
    if (await copyText(text, 'grid', true)) last = text;
  }
</script>

{#each sets as set (set.id)}
  <section id={set.id} class={{ square, even }}>
    <h2>
      {#if set.href}<a href={set.href}>{set.name}<Icon name="arrow" /></a>{:else}{set.name}{/if}
    </h2>
    <div
      style={end &&
        [4, 6].map((c) => `--s${c}:span ${leftover(set.items.length, c) || c}`).join(';')}
    >
      {#each set.items as [text, name], i (text)}
        <button
          class={{ ok: last === text }}
          aria-label={name ?? `${set.name} ${i + 1}: ${text}`}
          lang={name && locale === 'ga' ? 'en' : undefined}
          onclick={() => copy(text)}><FlagText {text} /></button
        >
      {/each}
      {#if end}<a class="end" href={end.href} aria-label={end.name}
          >{end.text}<Icon name="arrow" /></a
        >{/if}
    </div>
  </section>
{/each}

<style>
  section {
    scroll-margin-top: 122px;
  }
  h2 {
    padding: 12px var(--g) 11px;
    background: var(--slab);
    color: var(--slab-fg);
    font-size: 1.375rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }
  h2 a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: -12px calc(var(--g) * -1) -11px;
    padding: 12px var(--g) 11px;
    color: inherit;
  }
  h2 a:hover {
    background: var(--sun);
    color: var(--ink);
  }
  .end {
    grid-column: var(--s4);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    min-height: 64px;
    padding: 8px 6px 8px 8px;
    font-size: 0.875rem;
    background: var(--tint);
    color: var(--fg);
    font-weight: 800;
    line-height: 1.15;
  }
  .end:hover {
    background: var(--sun);
    color: var(--ink);
  }
  div {
    display: flex;
    flex-wrap: wrap;
  }
  button {
    flex: 1 0 auto;
    min-height: 64px;
    max-width: 100%;
    padding: 8px 14px;
    box-shadow: inset -1px -1px 0 var(--line);
    font:
      500 1.25rem/1.3 system-ui,
      sans-serif;
    white-space: pre;
  }
  button :global(img) {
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
  .square div {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .square button {
    height: 58px;
    padding: 0;
    font-size: 1.75rem;
    line-height: 1;
  }
  .even div {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .even button {
    padding: 0;
    font-size: 1.1875rem;
  }
  @media (width >= 700px) {
    .even div {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
    .square div {
      grid-template-columns: repeat(12, minmax(0, 1fr));
    }
    .end {
      grid-column: var(--s6);
      padding: 8px 14px;
      font-size: 1rem;
    }
    button {
      min-height: 84px;
      font-size: 1.5rem;
    }
    .square button {
      height: 72px;
    }
    .even button {
      font-size: 1.875rem;
    }
  }
</style>

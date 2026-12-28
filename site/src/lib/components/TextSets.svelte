<script lang="ts">
  /** Text you tap to copy, in named sets. Used by text faces and symbols. */
  import { track, currentLocale } from '#lib/analytics';
  import { t, type Locale } from '#lib/i18n/messages';
  import { showMessage } from '#lib/state/bar.svelte';
  import { copyBlockedMessage, writeClipboard } from '#lib/utils/copy';

  let {
    sets,
    locale,
    square = false,
    even = false,
  }: {
    sets: { id: string; name: string; items: [string, string?][] }[];
    locale: Locale;
    /** One character to a cell, in even columns. */
    square?: boolean;
    /** A few emoji to a cell, in even columns. */
    even?: boolean;
  } = $props();

  let last = $state('');

  async function copy(text: string) {
    if (!(await writeClipboard(text))) return showMessage(copyBlockedMessage());
    last = text;
    track('copy', { format: 'text', source: 'grid', locale: currentLocale() });
    showMessage(`${t(locale, 'copied')} ${text}`);
  }
</script>

{#each sets as set (set.id)}
  <section id={set.id} class={{ square, even }}>
    <h2>{set.name}</h2>
    <div>
      {#each set.items as [text, name], i (text)}
        <button
          class={{ ok: last === text }}
          aria-label={name ?? `${set.name} ${i + 1}: ${text}`}
          lang={name && locale === 'ga' ? 'en' : undefined}
          onclick={() => copy(text)}>{text}</button
        >
      {/each}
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

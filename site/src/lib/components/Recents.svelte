<script lang="ts">
  /**
   * The last few emoji this visitor copied: one full row. app.html reserves
   * the row before first paint when there is something to show, and the list
   * is read once, so nothing on the page moves under a finger.
   */
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { getRecents } from '#lib/state/recents.svelte';
  import { loadSearchData } from '#lib/search/index';
  import { COLUMNS } from '#lib/data/fit';
  import { copyEmoji } from '#lib/utils/copy';
  import { addToBuilder, isBuilderActive } from '#lib/state/builder.svelte';
  import { getSkinTone } from '#lib/state/skin-tone.svelte';
  import { applySkinTone } from '#lib/utils/skin-tone-apply';
  import { t, localeFromParam } from '#lib/i18n/messages';
  import { glyphFromHex } from '#lib/utils/glyph';
  import { rove } from '#lib/utils/rove';

  const locale = $derived(localeFromParam(page.params.lang));
  let recents = $state.raw<string[]>([]);
  let names = $state.raw(new Map<string, { emoji: string; name: string; href: string }>());

  const LABEL = 2;
  const spans = $derived(
    COLUMNS.map((c, i) => `--l${i}:span 1/span ${c - Math.min(recents.length, c - LABEL)}`).join(
      ';'
    )
  );
  const hidden = (index: number) =>
    COLUMNS.map((c, i) => (index >= c - LABEL ? `x${i}` : '')).join(' ');

  const glyph = (hex: string) => names.get(hex)?.emoji ?? glyphFromHex(hex);

  onMount(() => {
    recents = getRecents().slice(0, COLUMNS[3] - LABEL);
  });

  // Again when the language changes: the page is the same component.
  $effect(() => {
    const wanted = locale;
    if (!recents.length) return;
    loadSearchData(wanted)
      .then((entries) => {
        if (wanted !== locale) return;
        names = new Map(
          entries.map((e) => [
            String(e.hexLower),
            { emoji: String(e.emoji), name: String(e.annotation), href: String(e.detailRoute) },
          ])
        );
      })
      .catch(() => {
        // Without the index the row still copies; it just has no names.
      });
  });

  function tap(hexLower: string) {
    const emoji = glyph(hexLower);
    const known = names.get(hexLower);
    if (isBuilderActive())
      addToBuilder(applySkinTone(emoji, /1f3f[b-f]/.test(hexLower) ? '' : getSkinTone()));
    else
      copyEmoji(
        {
          emoji,
          hexLower,
          annotation: known?.name ?? emoji,
          href: known?.href,
          world: 'home',
          exact: /1f3f[b-f]/.test(hexLower),
        },
        'recents'
      );
  }
</script>

<div class="recents">
  {#if recents.length}
    <section
      class="m w-home"
      style={spans}
      aria-label={t(locale, 'recent')}
      data-testid="recents-strip"
      {@attach rove(recents)}
    >
      <h2 class="l"><span><span class="lt">{t(locale, 'recent')}</span></span></h2>
      {#each recents as hex, i (hex)}
        <button
          class="c {hidden(i)}"
          aria-label={names.get(hex)?.name ?? glyph(hex)}
          onclick={() => tap(hex)}>{glyph(hex)}</button
        >
      {/each}
    </section>
  {/if}
</div>

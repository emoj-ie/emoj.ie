<script lang="ts">
  /**
   * Versions of one emoji (skin tones, genders). They have no pages of their
   * own, so each one only copies; picking a tone also makes it the default.
   */
  import EmojiImage from './EmojiImage.svelte';
  import { fitStyle } from '#lib/data/fit';
  import { addToBuilder, isBuilderActive } from '#lib/state/builder.svelte';
  import { setSkinTone, getSkinTone } from '#lib/state/skin-tone.svelte';
  import { copyEmoji } from '#lib/utils/copy';
  import { applySkinTone, toneModifierFrom } from '#lib/utils/skin-tone-apply';
  import { rove } from '#lib/utils/rove';

  interface Variant {
    emoji: string;
    hexLower: string;
    annotation: string;
    /** Draw it, because the device may lack it. */
    picture?: boolean;
  }

  let {
    items,
    name,
    world,
    tones = false,
  }: { items: Variant[]; name: string; world: string; tones?: boolean } = $props();

  const chosen = $derived(applySkinTone(items[0].emoji, getSkinTone()));
  const fit = $derived(fitStyle(items.length, false, name));

  function pick(v: Variant) {
    if (tones) setSkinTone(toneModifierFrom(v.hexLower));
    // Couples can mix two tones, so a tone version is never re-toned.
    if (isBuilderActive()) addToBuilder(tones ? v.emoji : applySkinTone(v.emoji, getSkinTone()));
    else copyEmoji({ ...v, name: v.annotation, world, exact: tones }, 'detail');
  }
</script>

<section class="m vs w-{world}" style={fit.style} aria-label={name} {@attach rove(items)}>
  <h2 class="l"><span><span class="lt">{name}</span></span></h2>
  {#each items as v (v.hexLower)}
    <button
      class={['c', { on: tones && v.emoji === chosen }]}
      aria-label={v.annotation}
      onclick={() => pick(v)}
      >{#if v.picture}<EmojiImage hex={v.hexLower} emoji={v.emoji} />{:else}{v.emoji}{/if}</button
    >
  {/each}
</section>

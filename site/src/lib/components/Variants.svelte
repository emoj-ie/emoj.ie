<script lang="ts">
  /**
   * Versions of one emoji (skin tones, genders). They have no pages of their
   * own, so each one only copies; picking a tone also makes it the default.
   */
  import { fitStyle } from '#lib/data/fit';
  import { addToBuilder, isBuilderActive } from '#lib/state/builder.svelte';
  import { showCopied, showMessage } from '#lib/state/bar.svelte';
  import { setSkinTone, getSkinTone } from '#lib/state/skin-tone.svelte';
  import { copyBlockedMessage, writeClipboard } from '#lib/utils/copy';
  import { toneModifierFrom } from '#lib/utils/skin-tone-apply';
  import { rove } from '#lib/utils/rove';
  import { track, currentLocale } from '#lib/analytics';
  import { t } from '#lib/i18n/messages';

  interface Variant {
    emoji: string;
    hexLower: string;
    annotation: string;
  }

  let {
    items,
    name,
    world,
    tones = false,
  }: { items: Variant[]; name: string; world: string; tones?: boolean } = $props();

  const fit = $derived(fitStyle(items.length, false));

  function pick(v: Variant) {
    if (tones) setSkinTone(toneModifierFrom(v.hexLower));
    if (isBuilderActive()) {
      addToBuilder(v.emoji);
      return;
    }
    // Synchronous start, as everywhere (Safari).
    writeClipboard(v.emoji).then((ok) => {
      if (!ok) return showMessage(copyBlockedMessage());
      track('copy', { format: 'emoji', source: 'detail', locale: currentLocale() });
      showCopied(`${t(currentLocale(), 'copied')} ${v.emoji}`, v.emoji, {
        ...v,
        name: v.annotation,
        world,
      });
    });
  }
</script>

<section class="m vs w-{world}" style={fit.style} aria-label={name} {@attach rove(items)}>
  <h2 class="l"><span><span class="lt">{name}</span></span></h2>
  {#each items as v (v.hexLower)}
    <button
      class={[
        'c',
        { on: tones && toneModifierFrom(getSkinTone()) === toneModifierFrom(v.hexLower) },
      ]}
      aria-label={v.annotation}
      onclick={() => pick(v)}>{v.emoji}</button
    >
  {/each}
</section>

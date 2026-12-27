<script lang="ts">
  import { getSkinTone, setSkinTone } from '#lib/state/skin-tone.svelte';
  import { writeClipboard } from '#lib/utils/copy';
  import { track, currentLocale } from '#lib/analytics';

  interface Variant {
    emoji: string;
    hexLower: string;
    annotation: string;
    localAssetPath: string;
    cdnAssetPath: string;
    assetHex?: string;
    useLocalAsset?: boolean;
  }

  let { variants, baseEmoji = '' }: { variants: Variant[]; baseEmoji?: string } = $props();

  let currentTone = $state(getSkinTone());
  let copiedHex = $state('');

  function handlePick(tone: string, emoji: string, badgeKey: string) {
    // Update skin tone preference ('' = default yellow, clears the tone).
    currentTone = tone;
    setSkinTone(tone);

    // Copy the emoji — synchronous start, central fallback (issue #17).
    writeClipboard(emoji).then((ok) => {
      if (!ok) return;
      // Swatch clicks are copies too: same KPI, only on a confirmed write
      // (#26/#69).
      track('copy', { format: 'emoji', source: 'detail', locale: currentLocale() });
      copiedHex = badgeKey;
      setTimeout(() => {
        copiedHex = '';
      }, 1500);
    });
  }
</script>

{#if variants.length > 0}
  <div class="skin-tone-picker">
    <div class="skin-tone-grid" role="group" aria-label="Skin tone variants">
      {#if baseEmoji}
        <button
          type="button"
          class={[
            'skin-tone-btn',
            'skin-tone-default',
            {
              selected: currentTone === '',
              copied: copiedHex === 'default',
            },
          ]}
          aria-label="Default (no skin tone)"
          title="Default (no skin tone)"
          onclick={() => handlePick('', baseEmoji, 'default')}
        >
          <span class="glyph" aria-hidden="true">{baseEmoji}</span>
          {#if copiedHex === 'default'}
            <span class="copied-badge">Copied!</span>
          {/if}
        </button>
      {/if}
      {#each variants as variant (variant.hexLower)}
        <button
          type="button"
          class={[
            'skin-tone-btn',
            {
              selected: currentTone === variant.hexLower,
              copied: copiedHex === variant.hexLower,
            },
          ]}
          aria-label={variant.annotation}
          title={variant.annotation}
          onclick={() => handlePick(variant.hexLower, variant.emoji, variant.hexLower)}
        >
          <span class="glyph" aria-hidden="true">{variant.emoji}</span>
          {#if copiedHex === variant.hexLower}
            <span class="copied-badge">Copied!</span>
          {/if}
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  .skin-tone-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .skin-tone-btn {
    position: relative;
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
    padding: 0;
    border: 0;
    border-radius: 18px;
    background: var(--bg-soft);
    color: var(--text-strong);
    font-size: 34px;
    cursor: pointer;
  }

  .skin-tone-btn:hover {
    background: var(--bg-press);
  }

  .skin-tone-btn.selected {
    box-shadow: inset 0 0 0 3px var(--btn);
  }

  .copied-badge {
    position: absolute;
    inset: auto 0 -0.4rem;
    width: max-content;
    margin: auto;
    padding: 0.1rem 0.5rem;
    border-radius: 99px;
    background: var(--bg-success);
    color: var(--text-strong);
    font: 700 0.8rem var(--font-body);
  }
</style>

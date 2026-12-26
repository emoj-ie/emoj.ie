<script lang="ts">
  import { getSkinTone, setSkinTone } from '$lib/state/skin-tone.svelte';
  import EmojiImage from './EmojiImage.svelte';
  import { writeClipboard } from '$lib/utils/copy';
  import { track, currentLocale } from '$lib/analytics';

  interface Variant {
    emoji: string;
    hexLower: string;
    annotation: string;
    localAssetPath: string;
    cdnAssetPath: string;
    assetHex?: string;
    useLocalAsset?: boolean;
  }

  let {
    variants,
    baseEmoji = '',
  }: { variants: Variant[]; baseEmoji?: string } = $props();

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
    <span class="skin-tone-label">Skin tones</span>
    <div class="skin-tone-grid" role="group" aria-label="Skin tone variants">
      {#if baseEmoji}
        <button
          type="button"
          class={['skin-tone-btn', 'skin-tone-default', {
            selected: currentTone === '',
            copied: copiedHex === 'default',
          }]}
          aria-label="Default (no skin tone)"
          title="Default (no skin tone)"
          onclick={() => handlePick('', baseEmoji, 'default')}
        >
          <span class="skin-tone-glyph" aria-hidden="true">{baseEmoji}</span>
          {#if copiedHex === 'default'}
            <span class="copied-badge">Copied!</span>
          {/if}
        </button>
      {/if}
      {#each variants as variant (variant.hexLower)}
        <button
          type="button"
          class={['skin-tone-btn', {
            selected: currentTone === variant.hexLower,
            copied: copiedHex === variant.hexLower,
          }]}
          aria-label={variant.annotation}
          title={variant.annotation}
          onclick={() => handlePick(variant.hexLower, variant.emoji, variant.hexLower)}
        >
          <EmojiImage
            hex={variant.assetHex || variant.hexLower}
            annotation={variant.annotation}
            size={32}
            useLocal={variant.useLocalAsset !== false}
            emoji={variant.emoji}
            decorative
          />
          {#if copiedHex === variant.hexLower}
            <span class="copied-badge">Copied!</span>
          {/if}
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  .skin-tone-picker {
    display: grid;
    gap: 0.4rem;
  }

  .skin-tone-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-strong, #333);
  }

  .skin-tone-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .skin-tone-btn {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 2px solid transparent;
    border-radius: 0.5rem;
    background: var(--bg-surface, #fff);
    cursor: pointer;
    padding: 0.2rem;
    transition: border-color 0.15s ease;
  }

  .skin-tone-btn:hover {
    border-color: var(--border-hover, #bbb);
  }

  .skin-tone-btn.selected {
    border-color: var(--color-accent, #3b82f6);
  }

  .skin-tone-glyph {
    font-size: 1.5rem;
    line-height: 1;
  }

  .skin-tone-btn :global(.emoji-image-wrap) {
    width: 100%;
    height: 100%;
  }

  /* The swatch image renders inside EmojiImage, so :global is required. */
  .skin-tone-btn :global(img) {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .copied-badge {
    position: absolute;
    bottom: -1.25rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.65rem;
    white-space: nowrap;
    color: var(--color-success, #16a34a);
    font-weight: 600;
  }
</style>

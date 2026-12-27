<script lang="ts">
  /**
   * One decorative emoji: the visitor's own glyph when their device can be
   * trusted to have it (see rendersNatively), OpenMoji artwork otherwise.
   */
  import EmojiImage from './EmojiImage.svelte';

  let {
    item,
    size = 48,
  }: {
    item: {
      emoji: string;
      native: boolean;
      assetHex: string;
      annotation: string;
      useLocalAsset: boolean;
    };
    size?: number;
  } = $props();
</script>

{#if item.native}
  <span class="glyph" style="font-size: {size}px" aria-hidden="true">{item.emoji}</span>
{:else}
  <EmojiImage
    hex={item.assetHex}
    annotation={item.annotation}
    size={Math.round(size * 1.2)}
    useLocal={item.useLocalAsset !== false}
    emoji={item.emoji}
    decorative
  />
{/if}

<script lang="ts">
  /**
   * Renders an emoji SVG image with a working fallback chain:
   * local asset → CDN copy → native emoji glyph (emojiImageFallback action).
   */
  import { emojiImageFallback } from '$lib/utils/emoji-img';

  let {
    hex,
    annotation,
    size = 72,
    useLocal = true,
    loading = 'lazy',
    emoji = '',
    decorative = false,
    fetchpriority = 'auto',
  }: {
    hex: string;
    annotation: string;
    size?: number;
    useLocal?: boolean;
    loading?: 'lazy' | 'eager';
    emoji?: string;
    /** When true the image is presentational (alt="") — use where the
     *  accessible name is provided by adjacent text. */
    decorative?: boolean;
    fetchpriority?: 'high' | 'auto';
  } = $props();

  const upperHex = $derived(hex.toUpperCase());
  const cdnSrc = $derived(`https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/${upperHex}.svg`);
  const src = $derived(useLocal ? `/assets/emoji/base/${upperHex}.svg` : cdnSrc);
</script>

<span class="emoji-image-wrap">
  <img
    {src}
    alt={decorative ? '' : annotation}
    aria-hidden={decorative ? 'true' : undefined}
    width={size}
    height={size}
    {loading}
    {fetchpriority}
    decoding="async"
    data-cdn-src={cdnSrc}
    {@attach emojiImageFallback}
  />
  {#if emoji}
    <span
      class="emoji-image-fallback"
      aria-hidden="true"
      style={`font-size: ${Math.round(size * 0.7)}px`}>{emoji}</span
    >
  {/if}
</span>

<style>
  .emoji-image-wrap {
    display: inline-grid;
    place-items: center;
    position: relative;
  }

  img {
    object-fit: contain;
    display: block;
  }

  .emoji-image-fallback {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    line-height: 1;
    opacity: 0;
    pointer-events: none;
  }
</style>

<script lang="ts">
  /**
   * OpenMoji's drawing of an emoji, from our own server. If the file cannot
   * be loaded, the visitor's own emoji font takes its place.
   */
  import { pictureSrc } from '#lib/data/tiles';

  let {
    hex,
    emoji,
    src = pictureSrc(hex),
    alt = '',
    size = 44,
    loading = 'lazy',
  }: {
    hex: string;
    emoji: string;
    /** Another pack's drawing, in place of OpenMoji's. */
    src?: string;
    /** Leave empty where the name is already given by the control or text. */
    alt?: string;
    size?: number;
    loading?: 'lazy' | 'eager';
  } = $props();

  /** The picture that failed: another emoji on the same page gets its own try. */
  let failed = $state('');

  /**
   * Also catches images that failed before the page came to life. Attached
   * rather than written as `onerror`, which would put an inline handler in
   * the prerendered page and be refused by our own security policy.
   */
  function watch(img: HTMLImageElement) {
    const fail = () => (failed = src);
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener('error', fail);
    return () => img.removeEventListener('error', fail);
  }
</script>

{#if failed === src}
  <span class="e" aria-hidden={alt ? undefined : 'true'}>{emoji}</span>
{:else}
  <img {src} {alt} width={size} height={size} {loading} decoding="async" {@attach watch} />
{/if}

/**
 * Fallback chain for emoji <img> elements: local SVG → CDN copy → native
 * emoji glyph. Used as a Svelte action so it also catches images that
 * already failed before hydration (error events fired on prerendered HTML
 * are lost, so `complete && naturalWidth === 0` is re-checked on mount).
 *
 * Contract with the markup (see EmojiImage.svelte):
 *   - the img carries data-cdn-src with the CDN URL;
 *   - its parent contains a `.emoji-image-fallback` span holding the native
 *     emoji character, hidden with opacity 0 until revealed here.
 */
export function emojiImageFallback(img: HTMLImageElement) {
  function onError(): void {
    const cdn = img.dataset.cdnSrc;
    // img.src reflects the last value set (absolute, like cdn), so equality
    // alone means the CDN copy was already the one that failed.
    if (cdn && img.src !== cdn) {
      img.src = cdn;
      return;
    }
    // Both sources failed: hide the broken image (keeping its reserved box
    // so the layout and the overlaid fallback stay in place), reveal the
    // native glyph.
    img.style.visibility = 'hidden';
    // The glyph span is the img's next sibling inside EmojiImage's wrap.
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) {
      fallback.style.opacity = '1';
    }
  }

  img.addEventListener('error', onError);
  if (img.complete && img.naturalWidth === 0) {
    onError();
  }

  return () => {
    img.removeEventListener('error', onError);
  };
}

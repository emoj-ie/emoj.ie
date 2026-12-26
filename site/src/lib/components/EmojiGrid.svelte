<script lang="ts">
  import { goto } from '$app/navigation';
  import { copyEmoji } from '$lib/utils/copy';
  import { applySkinTone } from '$lib/utils/skin-tone-apply';
  import { getSkinTone } from '$lib/state/skin-tone.svelte';
  import { builderState, addToBuilder } from '$lib/state/builder.svelte';

  const builder = builderState();

  interface EmojiItem {
    annotation: string;
    emoji: string;
    hexLower: string;
    assetHex: string;
    detailRoute: string;
    useLocalAsset: boolean;
  }

  let { emojis }: { emojis: EmojiItem[] } = $props();

  let gridEl: HTMLDivElement | undefined = $state();
  // Roving tabindex (issue #17): one tile in the tab order, arrows move it.
  let focusIndex = $state(0);
  let bouncingHex = $state('');

  function imgSrc(item: EmojiItem): string {
    const hex = (item.assetHex || item.hexLower).toUpperCase();
    if (item.useLocalAsset !== false) {
      return `/assets/emoji/base/${hex}.svg`;
    }
    return `https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/${hex}.svg`;
  }

  function columnCount(): number {
    if (!gridEl) return 1;
    return getComputedStyle(gridEl).gridTemplateColumns.split(' ').length || 1;
  }

  function moveFocus(next: number) {
    const clamped = Math.max(0, Math.min(emojis.length - 1, next));
    focusIndex = clamped;
    const tiles = gridEl?.querySelectorAll<HTMLAnchorElement>('.panel-card');
    tiles?.[clamped]?.focus();
  }

  function handleKeydown(event: KeyboardEvent, index: number, item: EmojiItem) {
    const cols = columnCount();
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        moveFocus(index + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        moveFocus(index - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(index + cols);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(index - cols);
        break;
      case 'Enter':
        event.preventDefault();
        if (event.shiftKey) {
          // Shift+Enter opens the detail page (client-side, no reload).
          goto(item.detailRoute);
        } else {
          activateTile(item);
        }
        break;
    }
  }

  /** Enter (and click, in builder mode): append to the tray when the
   * builder is active, otherwise copy. Single-copy semantics untouched
   * when the builder is off (issue #21). */
  function activateTile(item: EmojiItem) {
    if (builder.active) {
      addToBuilder(applySkinTone(item.emoji, getSkinTone()));
      bounce(item.hexLower);
    } else {
      // Copy — string built synchronously in the gesture; the bounce is
      // success feedback, so it waits for the confirmed result.
      copyEmoji(
        {
          emoji: item.emoji,
          hexLower: item.hexLower,
          annotation: item.annotation,
        },
        'grid'
      ).then((ok) => {
        if (ok) bounce(item.hexLower);
      });
    }
  }

  function bounce(hexLower: string) {
    bouncingHex = hexLower;
    setTimeout(() => {
      bouncingHex = '';
    }, 400);
  }

  function handleClick(event: MouseEvent, item: EmojiItem) {
    if (!builder.active) return; // normal navigation
    event.preventDefault();
    activateTile(item);
  }
</script>

<div class={['panel-grid', { 'builder-mode': builder.active }]} bind:this={gridEl}>
  {#each emojis as item, index (item.hexLower)}
    <a
      href={item.detailRoute}
      class={`panel-card${bouncingHex === item.hexLower ? ' copy-bounce' : ''}`}
      title={item.annotation}
      aria-label={builder.active ? `${item.annotation} — add to tray` : item.annotation}
      style="--stagger-index: {Math.min(index, 12)}"
      tabindex={index === focusIndex ? 0 : -1}
      onkeydown={(e) => handleKeydown(e, index, item)}
      onclick={(e) => handleClick(e, item)}
      onfocus={() => {
        focusIndex = index;
      }}
    >
      <div class="panel-card-hero">
        <span class="emoji-image-wrap">
          <img
            src={imgSrc(item)}
            alt=""
            aria-hidden="true"
            width={72}
            height={72}
            loading="lazy"
            decoding="async"
          />
        </span>
      </div>
      <span class="panel-card-title">{item.annotation}</span>
    </a>
  {/each}
</div>

<style>
  .emoji-image-wrap {
    display: inline-grid;
    place-items: center;
  }

  .emoji-image-wrap img {
    object-fit: contain;
    display: block;
  }

  .panel-card.copy-bounce {
    animation: pop-bounce 360ms var(--spring-bounce);
  }

  /* Builder-mode cue (issue #21): a + badge on hover/focus. */
  .builder-mode .panel-card {
    position: relative;
  }

  .builder-mode .panel-card:hover::after,
  .builder-mode .panel-card:focus-visible::after {
    content: '+';
    position: absolute;
    top: 0.3rem;
    right: 0.45rem;
    width: 1.4rem;
    height: 1.4rem;
    display: grid;
    place-items: center;
    font-size: 1rem;
    font-weight: 700;
    color: #fff;
    background: var(--pop-mint, #3ec6a8);
    border-radius: 50%;
    pointer-events: none;
  }
</style>

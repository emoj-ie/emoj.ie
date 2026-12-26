<script lang="ts">
  import { goto } from '$app/navigation';
  import { copyEmoji } from '$lib/utils/copy';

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
          // Enter copies — string built synchronously in the gesture.
          copyEmoji({
            emoji: item.emoji,
            hexLower: item.hexLower,
            annotation: item.annotation,
          });
          bouncingHex = item.hexLower;
          setTimeout(() => {
            bouncingHex = '';
          }, 400);
        }
        break;
    }
  }
</script>

<div class="panel-grid" bind:this={gridEl}>
  {#each emojis as item, index (item.hexLower)}
    <a
      href={item.detailRoute}
      class="panel-card"
      class:copy-bounce={bouncingHex === item.hexLower}
      title={item.annotation}
      aria-label="{item.annotation} — copy"
      style="--stagger-index: {Math.min(index, 12)}"
      tabindex={index === focusIndex ? 0 : -1}
      onkeydown={(e) => handleKeydown(e, index, item)}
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
</style>

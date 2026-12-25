<script lang="ts">
  import EmojiImage from './EmojiImage.svelte';

  interface EmojiItem {
    annotation: string;
    emoji: string;
    hexLower: string;
    assetHex: string;
    detailRoute: string;
    useLocalAsset: boolean;
  }

  let { emojis }: { emojis: EmojiItem[] } = $props();
</script>

<div class="panel-grid">
  {#each emojis as item (item.hexLower)}
    <a href={item.detailRoute} class="panel-card" title={item.annotation}>
      <div class="panel-card-hero">
        <EmojiImage
          hex={item.assetHex || item.hexLower}
          annotation={item.annotation}
          size={72}
          useLocal={item.useLocalAsset !== false}
          emoji={item.emoji}
          decorative
        />
      </div>
      <span class="panel-card-title">{item.annotation}</span>
    </a>
  {/each}
</div>

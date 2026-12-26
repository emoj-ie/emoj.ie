<script lang="ts">
  import { onMount } from 'svelte';
  import RecentsStrip from '$lib/components/RecentsStrip.svelte';
  import Discovery from '$lib/components/Discovery.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, websiteSchema } from '$lib/utils/seo';
  import { humanize } from '$lib/utils/copy-formats';
  import { warmUpSearchData } from '$lib/search/index';

  let { data } = $props();

  // Warm the search index while the browser is idle so the first search
  // keystroke doesn't pay for the fetch. Never blocks first paint.
  onMount(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500));
    idle(() => warmUpSearchData());
  });

  const title = 'Search, Copy, And Explore Emojis | emoj.ie';
  const description =
    'Search emojis by category, copy in multiple formats, and jump to detailed pages.';
  const canonicalUrl = 'https://emoj.ie/';
  const jsonLd = [organizationSchema(), websiteSchema()];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="page-main">
  <RecentsStrip />
  <section class="panel-shell home-emoji-shell" aria-label="Emoji Explorer">
    <h1 class="visually-hidden">Emoji Categories</h1>
    <div class="panel-grid" data-level="group">
      {#each data.browsableCategories as cat (cat.key)}
        <a
          class="panel-card panel-card-link"
          href={cat.route}
          aria-label={`Open ${humanize(cat.key)}`}
        >
          <span class="panel-card-title">
            {cat.previewEmoji ? cat.previewEmoji.emoji : ''}
            {humanize(cat.key)}
          </span>
          <span class="panel-card-hero" aria-hidden="true">
            {#if cat.previewEmoji}
              <EmojiImage
                hex={cat.previewEmoji.assetHex}
                annotation={cat.previewEmoji.annotation}
                size={56}
                useLocal={cat.previewEmoji.useLocalAsset}
                emoji={cat.previewEmoji.emoji}
                loading="eager"
              />
            {/if}
          </span>
        </a>
      {/each}
    </div>
  </section>
  <Discovery />

  <p class="collections-link-row">
    Want a shortcut? Browse the <a href="/collections/">hand-picked collections</a> — from Party Time
    to genuinely Irish Weather.
  </p>
</main>

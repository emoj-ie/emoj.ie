<script lang="ts">
  import { onMount } from 'svelte';
  import RecentsStrip from '$lib/components/RecentsStrip.svelte';
  import Discovery from '$lib/components/Discovery.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, websiteSchema } from '$lib/utils/seo';
  import { humanize } from '$lib/utils/copy-formats';
  import { warmUpSearchData } from '$lib/search/index';
  import { t } from '$lib/i18n/messages';

  let { data } = $props();

  // Warm the search index while the browser is idle so the first search
  // keystroke doesn't pay for the fetch. Never blocks first paint.
  onMount(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500));
    idle(() => warmUpSearchData());
  });

  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga
      ? 'Cuardaigh, Cóipeáil agus Fiosraigh Emojis | emoj.ie'
      : 'Search, Copy, And Explore Emojis | emoj.ie'
  );
  const description = $derived(
    ga
      ? t('ga', 'homeIntro')
      : 'Search emojis by category, copy in multiple formats, and jump to detailed pages.'
  );
  const canonicalUrl = $derived(ga ? 'https://emoj.ie/ga/' : 'https://emoj.ie/');
  const jsonLd = [organizationSchema(), websiteSchema()];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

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
  {#if data.smokeShelf.length > 0}
    <section class="ga-shelf" aria-label={t(data.locale, 'gaSmokeShelfTitle')}>
      <h2>{t(data.locale, 'gaSmokeShelfTitle')} ☘️</h2>
      <p class="ga-shelf-intro">{t(data.locale, 'gaSmokeShelfIntro')}</p>
      <ul class="ga-shelf-list">
        {#each data.smokeShelf as item (item.gaRoute)}
          <li>
            <a href={item.gaRoute} lang="ga">
              <span aria-hidden="true">{item.emoji}</span>
              {item.gaAnnotation}
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <Discovery />

  <p class="collections-link-row">
    Want a shortcut? Browse the <a href="/collections/">hand-picked collections</a> — from Party Time
    to genuinely Irish Weather.
  </p>
</main>

<style>
  .ga-shelf {
    margin: 1.25rem 0 0;
    padding: 1rem 1.2rem;
    border: var(--border-chunky, 3px) solid var(--border-soft);
    border-radius: var(--radius-card, 20px);
    background: var(--bg-elevated);
  }

  .ga-shelf h2 {
    margin: 0 0 0.25rem;
    font-family: var(--font-display);
    font-size: 1.1rem;
  }

  .ga-shelf-intro {
    margin: 0 0 0.6rem;
    color: var(--text-muted);
    font-size: 0.92rem;
  }

  .ga-shelf-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .ga-shelf-list a {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.45rem 0.8rem;
    border: 2px solid var(--border-soft);
    border-radius: var(--radius-chip, 14px);
    background: var(--bg-soft);
    color: var(--text-body);
    text-decoration: none;
    min-height: 44px;
  }

  .ga-shelf-list a:hover {
    border-color: var(--pop-mint, #3ec6a8);
  }
</style>

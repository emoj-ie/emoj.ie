<script lang="ts">
  import { onMount } from 'svelte';
  import RecentsStrip from '$lib/components/RecentsStrip.svelte';
  import Discovery from '$lib/components/Discovery.svelte';
  import SeoHead from '$lib/components/SeoHead.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import { organizationSchema, websiteSchema } from '$lib/utils/seo';
  import { humanize } from '$lib/utils/copy-formats';
  import { categoryNameGa } from '$lib/i18n/taxonomy-ga';
  import { warmUpSearchData } from '$lib/search/index';
  import { t } from '$lib/i18n/messages';

  let { data } = $props();

  // Warm the search index while the browser is idle so the first search
  // keystroke doesn't pay for the fetch. Never blocks first paint.
  onMount(() => {
    // bind: a detached Window method can throw "Illegal invocation" in
    // some engines (Chromium is lenient; others unverified).
    const idle = window.requestIdleCallback?.bind(window) ?? ((cb: () => void) => setTimeout(cb, 1500));
    const schedule = () => idle(() => warmUpSearchData(data.locale));
    // Strictly after the load event: first paint must never pay for the
    // index (search-perf budget, issue #10).
    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }
  });

  const ga = $derived(data.locale === 'ga');
  const catName = (key: string) =>
    data.locale === 'ga' ? (categoryNameGa(key) ?? humanize(key)) : humanize(key);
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
    <h1 class="visually-hidden">{data.locale === 'ga' ? 'Catagóirí Emoji' : 'Emoji Categories'}</h1>
    <div class="panel-grid" data-level="group">
      {#each data.browsableCategories as cat (cat.key)}
        <a class="panel-card panel-card-link" href={cat.route} aria-label={catName(cat.key)}>
          <span class="panel-card-title">
            {cat.previewEmoji ? cat.previewEmoji.emoji : ''}
            {catName(cat.key)}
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
  {#if data.locale === 'en'}
    <Discovery />
  {/if}

  {#if data.locale === 'en'}
    <p class="collections-link-row">
      Want a shortcut? Browse the <a class="hit-target" href="/collections/"
        >hand-picked collections</a
      > — from Party Time to genuinely Irish Weather.
    </p>
  {/if}
</main>

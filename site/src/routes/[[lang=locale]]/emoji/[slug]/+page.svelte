<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
  import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
  import EmojiImage from '$lib/components/EmojiImage.svelte';
  import CopyButton from '$lib/components/CopyButton.svelte';
  import { setPageEmoji } from '$lib/state/page-copy.svelte';
  import CopyRow from '$lib/components/CopyRow.svelte';
  import FavoriteButton from '$lib/components/FavoriteButton.svelte';
  import SkinTonePicker from '$lib/components/SkinTonePicker.svelte';
  import { organizationSchema, emojiDetailSchema } from '$lib/utils/seo';
  import {
    humanize,
    formatCodepoints,
    formatCopyValue,
    wrapShortcode,
  } from '$lib/utils/copy-formats';
  import { detailPageTitle, detailPageTitleGa } from '$lib/utils/meaning';
  import { buildFaq, faqSchema } from '$lib/utils/faq';
  import { versionSlug } from '$lib/data/version-info';
  import { t } from '$lib/i18n/messages';
  import { categoryNameGa, subgroupNameGa } from '$lib/i18n/taxonomy-ga';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const emoji = $derived(data.emoji);

  // Global `c` shortcut copies this page's emoji (issue #17).
  $effect(() => {
    setPageEmoji({
      emoji: emoji.emoji,
      hexLower: emoji.hexLower,
      annotation: emoji.annotation,
    });
    return () => setPageEmoji(null);
  });
  const loc = $derived(data.locale);
  const categoryTitle = $derived(
    loc === 'ga'
      ? (categoryNameGa(data.breadcrumbData.categoryKey) ??
          humanize(data.breadcrumbData.categoryKey))
      : humanize(data.breadcrumbData.categoryKey)
  );
  const subgroupTitle = $derived(
    loc === 'ga'
      ? (subgroupNameGa(data.breadcrumbData.subgroupKey) ??
          humanize(data.breadcrumbData.subgroupKey))
      : humanize(data.breadcrumbData.subgroupKey)
  );
  // GA pages (issue #22 smoke slice): Irish name in title/h1/hero; body
  // sections stay EN until issue #24 completes the locale.
  const displayName = $derived(data.gaData?.annotation ?? emoji.annotation);
  const disambiguator = $derived(data.needsTitleDisambiguation ? emoji.hexcode : '');
  const title = $derived(
    data.locale === 'ga'
      ? detailPageTitleGa(displayName, emoji.emoji, disambiguator)
      : detailPageTitle(emoji.annotation, emoji.emoji, disambiguator)
  );
  const description = $derived(data.meaning);
  const canonicalUrl = $derived(
    data.locale === 'ga' && data.alternates
      ? `${SITE_URL}${data.alternates.ga}`
      : `${SITE_URL}${emoji.detailRoute}`
  );

  const breadcrumbItems = $derived(
    data.locale === 'ga'
      ? [
          { label: t('ga', 'breadcrumbHome'), href: '/ga/' },
          { label: categoryTitle, href: data.breadcrumbData.categoryRoute },
          { label: subgroupTitle, href: data.breadcrumbData.subgroupRoute },
          { label: displayName },
        ]
      : [
          { label: 'Home', href: '/' },
          { label: categoryTitle, href: data.breadcrumbData.categoryRoute },
          { label: subgroupTitle, href: data.breadcrumbData.subgroupRoute },
          { label: emoji.annotation },
        ]
  );

  const faq = $derived(
    buildFaq({
      locale: loc,
      displayName,
      emoji: emoji.emoji,
      meaning: data.meaning,
      shortcode: emoji.shortcodes.github.length > 0 ? wrapShortcode(emoji.shortcodes.github[0]) : '',
      emojiVersion: emoji.emojiVersion || undefined,
      unicodeVersion: emoji.unicode || undefined,
    })
  );

  const jsonLd = $derived([
    organizationSchema(),
    emojiDetailSchema(emoji, data.meaning),
    faqSchema(faq),
  ]);

  const codepoints = $derived(formatCodepoints(emoji.hexcode));
  const htmlEntities = $derived(formatCopyValue('html', emoji));

  const shortcodeRows = $derived.by(() => {
    const rows: { label: string; value: string }[] = [];
    const sets: [string, string[]][] = [
      ['GitHub', emoji.shortcodes.github],
      ['Slack', emoji.shortcodes.slack],
      ['Discord', emoji.shortcodes.discord],
    ];
    for (const [label, codes] of sets) {
      if (codes.length > 0) {
        rows.push({ label: `${label} shortcode`, value: wrapShortcode(codes[0]) });
      }
    }
    return rows;
  });
</script>

<SeoHead
  {title}
  {description}
  {canonicalUrl}
  ogImage={`${SITE_URL}/og/${emoji.pageSlug}.png`}
  ogImageWidth={1200}
  ogImageHeight={630}
  noindex={emoji.noindex}
  {jsonLd}
  alternates={data.alternates}
/>

<svelte:head>
  {#if emoji.useLocalAsset}
    <!-- The hero SVG is the LCP element on throttled runs: start its
         request at parse time so the service-worker round-trip doesn't
         push LCP past the 1800ms budget (issue #19 verification). -->
    <link
      rel="preload"
      as="image"
      href="/assets/emoji/base/{emoji.assetHex.toUpperCase()}.svg"
      fetchpriority="high"
    />
  {/if}
</svelte:head>

<Breadcrumbs items={breadcrumbItems} />

<main id="main-content" class="page-main">
  <article class="emoji-detail">
    <h1 class="emoji-detail-title">{displayName}</h1>

    <div class="emoji-hero-panel">
      <div class="emoji-detail-hero">
        <EmojiImage
          hex={emoji.assetHex}
          annotation={displayName}
          size={96}
          useLocal={emoji.useLocalAsset}
          loading="eager"
          fetchpriority="high"
          emoji={emoji.emoji}
        />
      </div>

      <div class="emoji-detail-art">
        <!-- Decorative duplicate of the labelled hero image above: hidden
             from AT so the emoji is announced once, not twice. -->
        <span class="detail-native-emoji" aria-hidden="true">
          {emoji.emoji}
        </span>
      </div>

      <div class="emoji-actions">
        <CopyButton
          emoji={emoji.emoji}
          hex={emoji.hexLower}
          annotation={emoji.annotation}
          displayLabel={displayName}
        />
        <FavoriteButton hex={emoji.hexLower} />
      </div>
    </div>

    <section class="detail-section" aria-labelledby="copy-formats-heading">
      <h2 id="copy-formats-heading">{t(loc, 'copySection')} {displayName}</h2>
      <div class="copy-format-list">
        <CopyRow label="Emoji" value={emoji.emoji} format="emoji" />
        <CopyRow label="Codepoints" value={codepoints} format="unicode" />
        <CopyRow label="HTML entities" value={htmlEntities} format="html" />
        {#each shortcodeRows as row (row.label)}
          <CopyRow label={row.label} value={row.value} format="shortcode" />
        {/each}
      </div>
    </section>

    <section class="detail-section" aria-labelledby="facts-heading">
      <h2 id="facts-heading">{t(loc, 'facts')}</h2>
      <dl class="emoji-meta">
        {#if emoji.emojiVersion || emoji.unicode}
          <dt>{t(loc, 'version')}</dt>
          <dd>
            {t(loc, 'addedIn')}
            {#if emoji.emojiVersion}
              <a
                class="hit-target"
                href="{loc === 'ga' ? '/ga' : ''}/new/{versionSlug(emoji.emojiVersion)}/"
                >Emoji {emoji.emojiVersion}</a
              >{#if emoji.unicode}&nbsp;/ Unicode {emoji.unicode}{/if}
            {:else}
              Unicode {emoji.unicode}
            {/if}
          </dd>
        {/if}
        <dt>{t(loc, 'category')}</dt>
        <dd><a class="hit-target" href={data.breadcrumbData.categoryRoute}>{categoryTitle}</a></dd>
        <dt>{t(loc, 'subgroup')}</dt>
        <dd><a class="hit-target" href={data.breadcrumbData.subgroupRoute}>{subgroupTitle}</a></dd>
        {#if emoji.cldrShortName}
          <dt>{t(loc, 'cldrName')}</dt>
          <dd>{emoji.cldrShortName}</dd>
        {/if}
        <dt>{t(loc, 'hexCode')}</dt>
        <dd>{emoji.hexLower}</dd>
      </dl>
      {#if (loc === 'ga' ? (data.gaData?.keywords ?? []) : emoji.cldrKeywords).length > 0}
        <h3 class="aka-heading">{t(loc, 'alsoKnownAs')}</h3>
        <ul class="keyword-tags" aria-label={t(loc, 'keywords')}>
          {#each loc === 'ga' ? (data.gaData?.keywords ?? []) : emoji.cldrKeywords as keyword (keyword)}
            <li>{keyword}</li>
          {/each}
        </ul>
      {/if}
    </section>

    <section class="detail-section" aria-labelledby="meaning-heading">
      <h2 id="meaning-heading">{t(loc, 'meaning')}</h2>
      {#each faq as qa (qa.q)}
        <h3 class="faq-q">{qa.q}</h3>
        <p class="meaning-text">{qa.a}</p>
      {/each}
    </section>

    {#if data.skinToneVariants.length > 0}
      <section class="detail-section variant-section" aria-labelledby="skin-tones-heading">
        <h2 id="skin-tones-heading">{t(loc, 'skinTones')}</h2>
        <SkinTonePicker variants={data.skinToneVariants} baseEmoji={emoji.emoji} />
      </section>
    {/if}

    {#if data.otherVariants.length > 0}
      <section class="detail-section variant-section" aria-labelledby="variants-heading">
        <h2 id="variants-heading">{t(loc, 'variants')}</h2>
        <ul class="variant-list">
          {#each data.otherVariants as variant (variant.assetHex)}
            <li>
              <EmojiImage
                hex={variant.assetHex}
                annotation={variant.annotation}
                size={36}
                useLocal={variant.useLocalAsset}
                emoji={variant.emoji}
              />
              <span>{variant.annotation}</span>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <section class="detail-section" aria-labelledby="platforms-heading">
      <h2 id="platforms-heading">{t(loc, 'howItLooks')}</h2>
      <p class="platform-note">
        Appearance varies by platform: what you see here is OpenMoji's design plus your device's own
        rendering.
      </p>
    </section>

    {#if data.related.length > 0}
      <section class="detail-section" aria-labelledby="related-heading">
        <h2 id="related-heading">{t(loc, 'relatedEmoji')}</h2>
        <ul class="related-grid">
          {#each data.related as item (item.assetHex)}
            <li>
              <a href={item.detailRoute} class="related-item" title={item.annotation}>
                <EmojiImage
                  hex={item.assetHex}
                  annotation={item.annotation}
                  size={40}
                  useLocal={item.useLocalAsset}
                  loading="lazy"
                  emoji={item.emoji}
                />
                <span class="related-name">{item.annotation}</span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if data.inCollections.length > 0}
      <section class="detail-section" aria-labelledby="in-collections-heading">
        <h2 id="in-collections-heading">In collections</h2>
        <ul class="collection-links">
          {#each data.inCollections as c (c.slug)}
            <li><a class="hit-target" href="/collections/{c.slug}/">{c.title}</a></li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if data.inComparisons.length > 0}
      <section class="detail-section" aria-labelledby="in-comparisons-heading">
        <h2 id="in-comparisons-heading">Easily confused</h2>
        <ul class="collection-links">
          {#each data.inComparisons as c (c.slug)}
            <li>
              <a class="hit-target" href="/compare/{c.slug}/"
                >{emoji.emoji} or {c.otherEmoji}? {c.title}</a
              >
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  </article>
</main>

<style>
  .collection-links {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .collection-links a {
    display: inline-flex;
    align-items: center;
    padding: 0.45rem 0.8rem;
    border: 2px solid var(--border-soft);
    border-radius: var(--radius-chip, 14px);
    background: var(--bg-elevated);
    color: var(--text-body);
    text-decoration: none;
  }

  .collection-links a:hover {
    border-color: var(--pop-coral, #ff7a6b);
  }

  .detail-native-emoji {
    font-size: clamp(2.2rem, 4.5vw, 4rem);
    line-height: 1;
  }

  .emoji-actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
  }

  .detail-section {
    display: grid;
    gap: 0.5rem;
  }

  .detail-section h2 {
    font-size: 1.15rem;
    color: var(--text-strong);
  }

  .copy-format-list {
    display: grid;
    gap: 0.4rem;
  }

  .aka-heading {
    font-size: 0.95rem;
    color: var(--text-strong);
    margin-top: 0.5rem;
  }

  .keyword-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .keyword-tags li {
    padding: 0.2rem 0.6rem;
    border: 1px solid var(--border-subtle, #eee);
    border-radius: 1rem;
    background: var(--bg-subtle, #fafafa);
    font-size: 0.8rem;
    /* text-muted on the soft chip bg is ~4.2:1 — just under AA for small
       text; body color clears it in both themes (issue #19). */
    color: var(--text-body, #333);
  }

  .meaning-text,
  .platform-note {
    font-size: 0.95rem;
    line-height: 1.55;
    color: var(--text-body, #333);
    max-width: 60ch;
  }

  .variant-list li {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .variant-list li span {
    font-size: 0.9rem;
    text-transform: capitalize;
  }

  .related-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
    gap: 0.5rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .related-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--border-subtle, #eee);
    border-radius: 0.5rem;
    text-decoration: none;
    color: var(--text-body, #333);
    transition: background-color 0.12s ease;
  }

  .related-item:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .related-name {
    font-size: 0.8rem;
    text-transform: capitalize;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>

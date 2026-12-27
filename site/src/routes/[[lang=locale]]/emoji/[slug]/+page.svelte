<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import EmojiImage from '#lib/components/EmojiImage.svelte';
  import Glyph from '#lib/components/Glyph.svelte';
  import CopyButton from '#lib/components/CopyButton.svelte';
  import { setPageEmoji } from '#lib/state/page-copy.svelte';
  import CopyRow from '#lib/components/CopyRow.svelte';
  import FavoriteButton from '#lib/components/FavoriteButton.svelte';
  import SkinTonePicker from '#lib/components/SkinTonePicker.svelte';
  import { organizationSchema, emojiDetailSchema } from '#lib/utils/seo';
  import { formatCodepoints, formatCopyValue, wrapShortcode } from '#lib/utils/copy-formats';
  import { detailPageTitle, detailPageTitleGa } from '#lib/utils/meaning';
  import { buildFaq, faqSchema } from '#lib/utils/faq';
  import { versionSlug } from '#lib/data/version-info';
  import { t } from '#lib/i18n/messages';
  import { categoryName, subgroupName } from '#lib/i18n/taxonomy';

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
  const categoryTitle = $derived(categoryName(loc, data.breadcrumbData.categoryKey));
  const subgroupTitle = $derived(subgroupName(loc, data.breadcrumbData.subgroupKey));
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
      shortcode:
        emoji.shortcodes.github.length > 0 ? wrapShortcode(emoji.shortcodes.github[0]) : '',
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
    <div class="emoji-hero-panel">
      <!-- Decorative: the labelled artwork beside it carries the name, so
           assistive tech hears the emoji once, not twice. -->
      <span class="detail-native-emoji" aria-hidden="true">{emoji.emoji}</span>

      <div class="hero-main">
        <h1 class="emoji-detail-title">{displayName}</h1>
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

      <figure class="emoji-detail-hero">
        <EmojiImage
          hex={emoji.assetHex}
          annotation={displayName}
          size={72}
          useLocal={emoji.useLocalAsset}
          loading="eager"
          fetchpriority="high"
          emoji={emoji.emoji}
        />
        <figcaption>{loc === 'ga' ? 'Leagan OpenMoji' : 'OpenMoji version'}</figcaption>
      </figure>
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
                <Glyph {item} size={34} />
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
        <ul class="collection-links chips">
          {#each data.inCollections as c (c.slug)}
            <li><a href="/collections/{c.slug}/">{c.title}</a></li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if data.inComparisons?.length}
      <section class="detail-section" aria-labelledby="in-comparisons-heading">
        <h2 id="in-comparisons-heading">Easily confused</h2>
        <ul class="collection-links chips">
          {#each data.inComparisons as c (c.slug)}
            <li>
              <a href="/compare/{c.slug}/">{emoji.emoji} or {c.otherEmoji}? {c.title}</a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  </article>
</main>

<style>
  .emoji-detail {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }

  .emoji-hero-panel {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 1.1rem;
    padding: 1.75rem 1.25rem 1.25rem;
    border-radius: 28px;
    background: var(--bg-soft);
    text-align: center;
  }

  .detail-native-emoji {
    font: 8.5rem/1.15 var(--font-emoji);
    color: var(--text-strong);
  }

  .hero-main {
    display: grid;
    gap: 1.25rem;
    width: 100%;
  }

  .emoji-detail-title::first-letter {
    text-transform: uppercase;
  }

  .emoji-actions {
    display: grid;
    gap: 0.6rem;
  }

  .emoji-detail-hero {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    color: var(--text-muted);
    font-size: 0.9rem;
  }

  .detail-section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
  }

  .copy-format-list {
    border-top: 1px solid var(--line);
  }

  .emoji-meta {
    margin: 0;
    display: grid;
    grid-template-columns: clamp(6.5rem, 26%, 11rem) minmax(0, 1fr);
    gap: 0.6rem 0.75rem;
  }

  .emoji-meta dt {
    color: var(--text-muted);
  }

  .emoji-meta dd {
    margin: 0;
    color: var(--text-strong);
    overflow-wrap: anywhere;
  }

  .aka-heading {
    margin-top: 0.75rem;
    font-size: 1.05rem;
  }

  .keyword-tags {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .keyword-tags li {
    padding: 0.3rem 0.85rem;
    border-radius: 99px;
    background: var(--bg-soft);
    font-size: 0.95rem;
  }

  .faq-q {
    margin-top: 0.4rem;
    font-size: 1.08rem;
  }

  .meaning-text,
  .platform-note {
    max-width: 62ch;
  }

  .variant-list,
  .related-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 9.5rem), 1fr));
    gap: 0.5rem;
  }

  .variant-list li,
  .related-item {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 64px;
    padding: 0.4rem 0.8rem;
    border-radius: 18px;
    background: var(--bg-soft);
    color: var(--text-strong);
    font-size: 0.95rem;
    line-height: 1.2;
    text-decoration: none;
  }

  .related-item:hover {
    background: var(--bg-press);
  }

  .related-name {
    min-width: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  @media (min-width: 720px) {
    .emoji-hero-panel {
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      column-gap: 3rem;
      padding: 2.5rem 3rem;
      text-align: start;
    }

    .detail-native-emoji {
      font-size: 12rem;
    }

    .emoji-actions {
      grid-template-columns: minmax(0, 26rem) auto;
      justify-content: start;
      align-items: start;
    }

    .emoji-detail-hero {
      position: absolute;
      right: 1.5rem;
      top: 1.25rem;
    }

    .hero-main {
      padding-top: 2rem;
    }
  }
</style>

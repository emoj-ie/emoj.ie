<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import CodeTile from '#lib/components/CodeTile.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import CompareTile from '#lib/components/CompareTile.svelte';
  import EmojiImage from '#lib/components/EmojiImage.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TextSets from '#lib/components/TextSets.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Variants from '#lib/components/Variants.svelte';
  import { setPageEmoji } from '#lib/state/page-copy.svelte';
  import { addToBuilder, openBuilder } from '#lib/state/builder.svelte';
  import { isFavorite, toggleFavorite } from '#lib/state/favorites.svelte';
  import { getSkinTone } from '#lib/state/skin-tone.svelte';
  import { track, currentLocale } from '#lib/analytics';
  import { pictureSrc } from '#lib/data/tiles';
  import { copyEmoji } from '#lib/utils/copy';
  import { applySkinTone } from '#lib/utils/skin-tone-apply';
  import { titleSize } from '#lib/utils/title-size';
  import { organizationSchema, emojiDetailSchema } from '#lib/utils/seo';
  import { formatCodepoints, formatCopyValue, wrapShortcode } from '#lib/utils/copy-formats';
  import { detailPageTitle, detailPageTitleGa } from '#lib/utils/page-title';
  import { buildFaq, faqSchema } from '#lib/utils/faq';
  import { versionSlug } from '#lib/data/version-info';
  import { t } from '#lib/i18n/messages';
  import { categoryName, subgroupName } from '#lib/i18n/taxonomy';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const emoji = $derived(data.emoji);

  // Global `c` shortcut copies this page's emoji (issue #17).
  const displayName = $derived(data.gaData?.annotation ?? emoji.annotation);
  const copyable = $derived({
    emoji: emoji.emoji,
    hexLower: emoji.hexLower,
    annotation: emoji.annotation,
    name: displayName,
    picture: !data.native,
    world: data.world,
  });
  $effect(() => {
    setPageEmoji(data.pictureOnly ? null : copyable);
    return () => setPageEmoji(null);
  });
  const toned = $derived(applySkinTone(emoji.emoji, getSkinTone()));
  let copied = $state(false);

  function copyIt() {
    copyEmoji(copyable, 'detail').then((ok) => {
      copied = ok;
      setTimeout(() => (copied = false), 1500);
    });
  }

  function toggleHeart() {
    toggleFavorite(emoji.hexLower);
    if (isFavorite(emoji.hexLower)) track('favorite', { locale: currentLocale() });
  }

  function addIt() {
    openBuilder();
    addToBuilder(toned);
  }
  const loc = $derived(data.locale);
  const categoryTitle = $derived(categoryName(loc, data.breadcrumbData.categoryKey));
  const subgroupTitle = $derived(subgroupName(loc, data.breadcrumbData.subgroupKey));
  const disambiguator = $derived(data.needsTitleDisambiguation ? emoji.hexcode : '');
  const png = $derived(data.styles.length > 1);
  const title = $derived(
    data.locale === 'ga'
      ? detailPageTitleGa(displayName, emoji.emoji, disambiguator, png)
      : detailPageTitle(emoji.annotation, emoji.emoji, disambiguator, png)
  );
  // A search result shows this on its own, so it names the emoji, and says
  // what else is here when the meaning is short.
  const named = $derived(
    data.meaning.length > 90 && data.meaning.toLowerCase().includes(displayName.toLowerCase())
      ? data.meaning
      : `${emoji.emoji} ${displayName[0].toUpperCase()}${displayName.slice(1)} emoji: ${data.meaning}`
  );
  const description = $derived(
    named.length < 110 && data.locale !== 'ga'
      ? `${named} Copy it with one tap, ${data.styles.length > 1 ? 'save it as PNG or SVG, ' : ''}and see its codes.`
      : named
  );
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
      emoji: data.native ? emoji.emoji : '',
      meaning: data.meaning,
      letters: /^1f1..-1f1..$/.test(emoji.hexLower)
        ? emoji.hexLower
            .split('-')
            .map((h) => String.fromCharCode(parseInt(h, 16) - 0x1f1a5))
            .join('')
        : '',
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

  /** GitHub, Slack and Discord usually agree; say each code once. */
  const codes = $derived.by(() => {
    const rows: { label: string; value: string; format: 'unicode' | 'html' | 'shortcode' }[] = [
      { label: 'Unicode', value: formatCodepoints(emoji.hexcode), format: 'unicode' },
      { label: 'HTML', value: formatCopyValue('html', emoji), format: 'html' },
    ];
    for (const [label, list] of [
      ['GitHub', emoji.shortcodes.github],
      ['Slack', emoji.shortcodes.slack],
      ['Discord', emoji.shortcodes.discord],
    ] as const) {
      if (!list.length) continue;
      const value = wrapShortcode(list[0]);
      const same = rows.find((r) => r.value === value);
      if (same) same.label += `, ${label}`;
      else rows.push({ label, value, format: 'shortcode' });
    }
    return rows;
  });
  // Three across, and the wide ones close the rows.
  const spare = $derived((3 - (codes.length % 3)) % 3);
  const codeSpan = (i: number) => ((i === 0 && spare >= 1) || (i === 2 && spare === 2) ? 2 : 1);

  const compared = $derived(data.inComparisons ?? []);
  // One comparison sits beside the collections; more get a grid of their own.
  const alone = $derived(compared.length > 1);
  const alsoIn = $derived((alone ? 0 : compared.length * 2) + data.inCollections.length);
  const keywords = $derived(
    (loc === 'ga' ? (data.gaData?.keywords ?? []) : emoji.cldrKeywords).filter(
      (k) => k !== displayName
    )
  );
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

<main id="main-content" class="split emo w-{data.world}">
  <div class="side">
    <div class="in">
      <div class="stage">
        <!-- The labelled Copy button below does the same thing, so assistive
             tech hears the emoji once. -->
        {#if data.native}
          <button class="e" tabindex="-1" aria-hidden="true" onclick={copyIt}>{toned}</button>
        {:else}
          <EmojiImage
            hex={emoji.hexLower}
            emoji={emoji.emoji}
            alt={displayName}
            size={200}
            loading="eager"
          />
        {/if}
      </div>
      <div class="name">
        <Breadcrumbs items={breadcrumbItems} />
        <h1 class="emoji-detail-title" style={titleSize(displayName)}>{displayName}</h1>
        {#if data.otherName && data.otherName !== displayName}
          <p lang={loc === 'ga' ? 'en' : 'ga'}>{data.otherName}</p>
        {/if}
      </div>
      <div class="act emoji-actions">
        {#if data.pictureOnly}
          <a class="cp copy-btn" href={pictureSrc(emoji.hexLower)} download="{emoji.pageSlug}.svg"
            >{loc === 'ga' ? 'Íoslódáil' : 'Save picture'}</a
          >
        {:else}
          <button class="cp copy-btn" aria-label="{t(loc, 'copy')}: {displayName}" onclick={copyIt}
            >{copied ? t(loc, 'copied') : t(loc, 'copy')}{#if data.native}&nbsp;<span
                class="e"
                aria-hidden="true">{toned}</span
              >{/if}</button
          >
        {/if}
        <button
          class="favorite-btn"
          aria-label={t(loc, 'favourite')}
          aria-pressed={isFavorite(emoji.hexLower)}
          onclick={toggleHeart}><Icon name="heart" /></button
        >
        {#if !data.pictureOnly}
          <button aria-label={t(loc, 'addToBuilder')} onclick={addIt}><Icon name="plus" /></button>
        {/if}
      </div>
    </div>
  </div>

  <div class="cq">
    <section class="say">
      <h2 class="faq-q">{faq[0].q}</h2>
      <p class="meaning-text">{faq[0].a}</p>
      {#if data.day}
        <p class="on-day">
          <a href="/emoji-of-the-day/#{data.day.month.toLowerCase()}">Emoji of the day</a> on {data
            .day.date}
          {data.day.month}: {data.day.reason}.
        </p>
      {/if}
    </section>

    {#if data.skinToneVariants.length > 0}
      <Variants
        name={t(loc, 'skinTones')}
        items={[
          {
            emoji: emoji.emoji,
            hexLower: emoji.hexLower,
            picture: !data.native,
            annotation: loc === 'ga' ? 'Gan dath' : 'Default (no skin tone)',
          },
          ...data.skinToneVariants,
        ]}
        world={data.world}
        tones
      />
    {/if}
    {#if data.otherVariants.length > 0}
      <Variants name={t(loc, 'variants')} items={data.otherVariants} world={data.world} />
    {/if}

    {#if data.styles.length > 1}
      <Styles
        styles={data.styles}
        tonedStyles={data.tonedStyles}
        tonedHex={data.skinToneVariants.find((v) => v.emoji === toned)?.hexLower}
        hex={emoji.hexLower}
        emoji={emoji.emoji}
        file={emoji.pageSlug}
        locale={loc}
      />
    {/if}

    {#if alone}
      <div class="cmps in-lists">
        {#each compared as c (c.slug)}<CompareTile {...c} world={data.world} />{/each}
      </div>
    {/if}
    {#if alsoIn > 0}
      <div class="tiles also in-lists" style="--last:{1 + ((3 - (alsoIn % 3)) % 3)}">
        {#each alone ? [] : compared as c (c.slug)}<CompareTile {...c} world={data.world} />{/each}
        {#each data.inCollections as c (c.slug)}<CollectionTile {...c} />{/each}
      </div>
    {/if}

    {#if data.related.length > 0}
      <Mosaic
        name={t(loc, 'relatedEmoji')}
        sub="{subgroupTitle} →"
        href={data.breadcrumbData.subgroupRoute}
        items={data.related}
        world={data.world}
        source="detail"
        pictures={data.pictureOnly}
      />
    {/if}

    {#if data.combinations}
      <TextSets
        sets={[
          {
            id: 'combinations',
            name: `${t(loc, 'combinations')} ${loc === 'ga' ? 'le' : 'with'} ${emoji.emoji}`,
            items: data.combinations.map((text) => [text]),
          },
        ]}
        locale={loc}
        even
        end={{
          text: loc === 'ga' ? 'Tuilleadh' : 'More',
          name: loc === 'ga' ? 'Tuilleadh teaglamaí' : 'More combinations',
          href: `${loc === 'ga' ? '/ga' : ''}/emoji-combinations/`,
        }}
      />
    {/if}

    <section class="trio" aria-label={loc === 'ga' ? 'Cóid' : 'Codes'}>
      {#each codes as code, i (code.label)}<CodeTile {...code} span={codeSpan(i)} />{/each}
    </section>

    <section class={['facts', { pair: data.styles.length > 1 }]} aria-label={t(loc, 'facts')}>
      {#if emoji.emojiVersion}
        <a class="blk" href="{loc === 'ga' ? '/ga' : ''}/new/{versionSlug(emoji.emojiVersion)}/"
          ><small>{t(loc, 'addedIn')}{emoji.unicode ? ` Unicode ${emoji.unicode}` : ''}</small><b
            >Emoji {emoji.emojiVersion}</b
          ></a
        >
      {:else}
        <div class="blk">
          <small>{t(loc, 'addedIn')}</small><b
            >{data.pictureOnly ? 'OpenMoji' : `Unicode ${emoji.unicode ?? ''}`}</b
          >
        </div>
      {/if}
      <a class="blk" href={data.breadcrumbData.subgroupRoute}
        ><small>{t(loc, 'subgroup')}</small><b>{subgroupTitle}</b></a
      >
      {#if data.styles.length === 1}
        <a class="blk" href={pictureSrc(emoji.hexLower)} download="{emoji.pageSlug}.svg"
          ><small>{loc === 'ga' ? 'Leagan OpenMoji' : 'OpenMoji version'}</small><EmojiImage
            hex={emoji.hexLower}
            emoji={emoji.emoji}
            alt={loc === 'ga' ? 'Íoslódáil SVG' : 'Download SVG'}
            size={72}
          /></a
        >
      {/if}
    </section>

    <section class="more-info">
      {#if keywords.length > 0}
        <div>
          <h2>{t(loc, 'alsoKnownAs')}</h2>
          <p class="keywords">{keywords.join(', ')}</p>
        </div>
      {/if}
      {#each faq.slice(1) as qa (qa.q)}
        <div>
          <h2 class="faq-q">{qa.q}</h2>
          <p>{qa.a}</p>
        </div>
      {/each}
    </section>
  </div>
</main>

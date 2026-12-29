<script lang="ts">
  import { onMount } from 'svelte';
  import BuilderTray from '#lib/components/BuilderTray.svelte';
  import LinkChoice from '#lib/components/LinkChoice.svelte';
  import Mosaic from '#lib/components/Mosaic.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { CATEGORY_GLYPHS } from '#lib/data/popular';
  import { categoryShortName } from '#lib/i18n/category-short';
  import { t } from '#lib/i18n/messages';
  import { builderState, closeBuilder, fillBuilder, openBuilder } from '#lib/state/builder.svelte';
  import { readCombineLink } from '#lib/utils/combine-link';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const root = $derived(ga ? '/ga/' : '/');
  const canonicalUrl = $derived(`https://emoj.ie${root}combine/`);
  const heading = $derived(ga ? 'Cumaisc emoji' : 'Combine emoji');
  const title = $derived(
    ga
      ? 'Cumaisc emoji: cóipeáil roinnt le chéile | emoj.ie'
      : 'Combine emoji: copy and share several together | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Tapáil emoji chun iad a chur i ndiaidh a chéile, ansin cóipeáil nó comhroinn iad go léir le chéile.'
      : 'Tap emoji to put them in a row, then copy them all at once or share the row as a link. Up to 50 at a time.'
  );
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: `https://emoj.ie${root}` },
      { name: heading, url: canonicalUrl },
    ]),
  ]);

  /** A link pasted over this page, which does not load it again. */
  function openLink() {
    const items = readCombineLink(location.hash);
    if (!items.length) return;
    fillBuilder(items);
    history.replaceState(history.state, '', location.pathname);
  }

  onMount(() => {
    openBuilder();
    return () => {
      // Nothing picked: the next page works as it always does.
      if (!builderState().items.length) closeBuilder();
    };
  });
</script>

<svelte:window onhashchange={openLink} />

<SeoHead
  {title}
  {description}
  {canonicalUrl}
  {jsonLd}
  alternates={data.alternates}
  ogImage="https://emoj.ie/og/combine.png"
  ogImageWidth={1200}
  ogImageHeight={630}
/>

<main id="main-content" class="w-objects">
  <Poster
    title={heading}
    sub={ga
      ? 'Tapáil emoji chun iad a chur le chéile. Ansin cóipeáil iad go léir.'
      : 'Tap emoji to put them together. Then copy or share them all.'}
    glyph="🧩"
    crumbs={[{ label: t(data.locale, 'breadcrumbHome'), href: root }, { label: heading }]}
  />
  <BuilderTray stage />
  <LinkChoice locale={data.locale} />
  <div class="cq">
    <Mosaic name={t(data.locale, 'popular')} items={data.popular} world="home" />
  </div>
  <div class="picks">
    {#each data.walls as wall (wall.key)}
      <div class="cq">
        <Mosaic
          name={categoryShortName(data.locale, wall.key)}
          sub="{wall.count} emoji"
          href="{root}{wall.key}/"
          items={wall.items}
          deco={CATEGORY_GLYPHS[wall.key]}
          world={wall.key}
        />
      </div>
    {/each}
  </div>
</main>

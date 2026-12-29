<script lang="ts">
  import LinkChoice from '#lib/components/LinkChoice.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import TextSets from '#lib/components/TextSets.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'combinations'));
  const title = $derived(
    ga
      ? 'Teaglamaí emoji le cóipeáil: 🥰💕 🎂🎉 ☘️💚 | emoj.ie'
      : 'Emoji combinations to copy and paste: 🥰💕 🎂🎉 | emoj.ie'
  );
  const description = $derived(
    ga
      ? `${data.count} teaglaim emoji le cóipeáil le tapáil amháin: grá, breithlá, maidin mhaith, oíche mhaith, an Nollaig, Éire agus eile.`
      : `${data.count} emoji combinations to copy with one tap: love, birthday, good morning, good night, cute, dark, Christmas, Ireland and more.`
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}emoji-combinations/`);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: heading, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="split w-smileys-emotion">
  <div class="side">
    <div class="in">
      <Poster
        title={heading}
        sub={t(data.locale, 'tapToCopy')}
        glyph="💕"
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
          { label: heading },
        ]}
      />
      <Rail items={data.sets} />
    </div>
  </div>
  <LinkChoice locale={data.locale} />
  <div><TextSets sets={data.sets} locale={data.locale} even /></div>
</main>

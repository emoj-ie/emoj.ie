<script lang="ts">
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import TextSets from '#lib/components/TextSets.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'textSymbols'));
  const title = $derived(
    ga
      ? 'Siombailí téacs le cóipeáil: ♥ ★ → ✓ • | emoj.ie'
      : 'Text symbols to copy and paste: ♥ ★ → ✓ • | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Siombailí téacs le cóipeáil le tapáil amháin: croíthe, réaltaí, saigheada, ticeanna, urchair, matamaitic, airgeadra, uimhreacha beaga agus sínte fada.'
      : 'Text symbols to copy with one tap: hearts, stars, arrows, ticks, bullets, maths, currency, small numbers, Roman numerals and fadas.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}text-symbols/`);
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

<main id="main-content" class="split w-symbols">
  <div class="side">
    <div class="in">
      <Poster
        title={heading}
        sub={t(data.locale, 'tapToCopy')}
        glyph="⭐"
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
          { label: heading },
        ]}
      />
      <Rail items={data.sets.map((s) => ({ href: `#${s.id}`, glyph: s.glyph, name: s.name }))} />
    </div>
  </div>
  <div><TextSets sets={data.sets} locale={data.locale} square /></div>
</main>

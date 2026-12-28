<script lang="ts">
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import TextSets from '#lib/components/TextSets.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'textFaces'));
  const title = $derived(
    ga
      ? 'Aghaidheanna téacs le cóipeáil: ¯\\_(ツ)_/¯ | emoj.ie'
      : 'Text faces to copy and paste: ¯\\_(ツ)_/¯ and more | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Aghaidheanna téacs le cóipeáil le tapáil amháin: croitheadh guaillí, aghaidh Lenny, bord iompaithe, sona, brónach, feargach, grá agus ainmhithe.'
      : 'Text faces and kaomoji to copy with one tap: shrug, Lenny face, table flip, happy, sad, angry, love, hugs and animals.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}text-faces/`);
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

<main id="main-content" class="split w-travel-places">
  <div class="side">
    <div class="in">
      <Poster
        title={heading}
        sub={t(data.locale, 'tapToCopy')}
        glyph="🤷"
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
          { label: heading },
        ]}
      />
      <Rail items={data.sets.map((s) => ({ href: `#${s.id}`, glyph: s.glyph, name: s.name }))} />
    </div>
  </div>
  <div><TextSets sets={data.sets} locale={data.locale} /></div>
</main>

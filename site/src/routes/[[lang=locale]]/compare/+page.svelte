<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CompareTile from '#lib/components/CompareTile.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { t } from '#lib/i18n/messages';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga
      ? 'Emoji i gcomparáid — cé acu is ceart? | emoj.ie'
      : 'Emoji comparisons — which one do I use? | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Emoji atá cosúil lena chéile: an difríocht eatarthu agus cathain ba cheart gach ceann a úsáid.'
      : 'Commonly confused emoji, told apart: the visual difference and when to use each.'
  );
  const canonicalUrl = $derived(`${SITE_URL}${ga ? '/ga' : ''}/compare/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-activities">
  <Poster
    title={ga ? 'Cé acu is ceart?' : 'Which one do I use?'}
    sub={description}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'compare') },
    ]}
  />
  <div class="cmps">
    {#each data.comparisons as c (c.slug)}<CompareTile {...c} />{/each}
  </div>
</main>

<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import CompareTile from '#lib/components/CompareTile.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = 'Emoji comparisons — which one do I use? | emoj.ie';
  const description =
    'Commonly confused emoji, told apart: the visual difference and when to use each.';
  const canonicalUrl = `${SITE_URL}/compare/`;
  const jsonLd = [organizationSchema(), webPageSchema(title, description, canonicalUrl)];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="w-activities">
  <Poster
    title="Which one do I use?"
    sub={description}
    crumbs={[{ label: 'Home', href: '/' }, { label: 'Compare' }]}
  />
  <div class="cmps">
    {#each data.comparisons as c (c.slug)}<CompareTile {...c} />{/each}
  </div>
</main>

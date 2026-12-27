<script lang="ts">
  import { onMount } from 'svelte';
  import { track } from '#lib/analytics';

  import SeoHead from '#lib/components/SeoHead.svelte';
  import Names from '#lib/components/Names.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  // Keep the emoji out of the <title> (plain-text SERP noise).
  const plainTitle = $derived(data.title.replace(/\p{Extended_Pictographic}+/gu, '').trim());
  const title = $derived(`${plainTitle} — emoji collection`);
  const canonicalUrl = $derived(`${SITE_URL}/collections/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, data.blurb, canonicalUrl)]);

  onMount(() => {
    track('collection-view', { slug: data.slug });
  });
</script>

<SeoHead {title} description={data.blurb} {canonicalUrl} {jsonLd} />

<main id="main-content" class="split w-smileys-emotion">
  <div class="side">
    <div class="in">
      <Poster
        title={plainTitle}
        sub={data.blurb}
        glyph={data.items[0][0]}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Collections', href: '/collections/' },
          { label: plainTitle },
        ]}
      />
      <Rail items={data.siblings} current="/collections/{data.slug}/" />
    </div>
  </div>
  <div class="cq">
    <Names
      items={data.items}
      world="smileys-emotion"
      end={{ name: 'All collections', href: '/collections/' }}
    />
  </div>
</main>

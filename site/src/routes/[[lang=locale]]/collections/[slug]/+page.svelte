<script lang="ts">
  import { onMount } from 'svelte';
  import { track } from '#lib/analytics';

  import SeoHead from '#lib/components/SeoHead.svelte';
  import CollectionTile from '#lib/components/CollectionTile.svelte';
  import Names from '#lib/components/Names.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import { t } from '#lib/i18n/messages';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const prefix = $derived(ga ? '/ga' : '');
  const title = $derived(
    ga
      ? `Emoji: ${data.title}, ${data.items.length} le cóipeáil | emoj.ie`
      : `${data.title} emoji: ${data.items.length} to copy and paste | emoj.ie`
  );
  const canonicalUrl = $derived(`${SITE_URL}${prefix}/collections/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, data.blurb, canonicalUrl)]);

  onMount(() => {
    track('collection-view', { slug: data.slug });
  });
</script>

<SeoHead {title} description={data.blurb} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="split w-smileys-emotion">
  <div class="side">
    <div class="in">
      <Poster
        title={data.title}
        sub={data.blurb}
        glyph={data.items[0][0]}
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: `${prefix}/` },
          { label: t(data.locale, 'collectionsTitle'), href: `${prefix}/collections/` },
          { label: data.title },
        ]}
      />
      <Rail items={data.siblings} current="{prefix}/collections/{data.slug}/" />
    </div>
  </div>
  <div class="cq">
    <Names
      items={data.items}
      world="smileys-emotion"
      end={{
        name: ga ? 'Gach bailiúchán' : 'All collections',
        href: `${prefix}/collections/`,
      }}
    />
    <div class="tiles">
      {#each data.more as c (c.slug)}<CollectionTile {...c} />{/each}
    </div>
  </div>
</main>

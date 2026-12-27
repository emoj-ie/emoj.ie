<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { copyEmoji } from '#lib/utils/copy';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const title = $derived(`${data.title}: the difference | emoj.ie`);
  const description = $derived(
    `${data.a.emoji} ${data.a.annotation} or ${data.b.emoji} ${data.b.annotation}? The visual difference and when to use each.`
  );
  const canonicalUrl = $derived(`${SITE_URL}/compare/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="versus w-{data.a.group}">
  <div class="two">
    {#each [data.a, data.b] as side (side.hexLower)}
      <div>
        <button
          class="e"
          aria-label="Copy {side.annotation}"
          onclick={() =>
            copyEmoji({ ...side, href: side.detailRoute, world: data.a.group }, 'detail')}
          >{side.emoji}</button
        >
        <a href={side.detailRoute}><b>{side.annotation}</b></a>
      </div>
    {/each}
  </div>
  <Poster
    title={data.title}
    crumbs={[
      { label: 'Home', href: '/' },
      { label: 'Compare', href: '/compare/' },
      { label: data.title },
    ]}
  />
  <section class="say">
    <h2>What’s the difference?</h2>
    <p class="compare-difference">{data.difference}</p>
  </section>
  <section class="more-info">
    {#each [data.a, data.b] as side (side.hexLower)}
      <h2><span aria-hidden="true">{side.emoji}</span> <b>{side.annotation}</b></h2>
      <p>{side.meaning}</p>
    {/each}
  </section>
</main>

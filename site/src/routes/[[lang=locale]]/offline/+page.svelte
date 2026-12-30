<script lang="ts">
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(ga ? 'Tá tú as líne' : 'You’re offline');
</script>

<SeoHead
  title="{heading} | emoj.ie"
  description={ga ? 'Níl an leathanach seo sábháilte fós.' : 'This page isn’t saved yet.'}
  canonicalUrl="https://emoj.ie{ga ? '/ga' : ''}/offline/"
  noindex={true}
/>

<main id="main-content" class="w-home">
  <Poster
    title={heading}
    sub={ga
      ? 'Níl an leathanach seo sábháilte fós, ach oibríonn an cuardach, agus gach leathanach ar thug tú cuairt air cheana.'
      : 'This page isn’t saved yet, but search still works, and so does every page you’ve already visited.'}
    glyph="📡"
  />
  <CategoryWall locale={data.locale} />
</main>

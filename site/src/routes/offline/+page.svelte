<script lang="ts">
  import CategoryWall from '#lib/components/CategoryWall.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
</script>

<SeoHead
  title="You're offline | emoj.ie"
  description="This page isn't cached yet."
  canonicalUrl="https://emoj.ie/offline/"
  noindex={true}
/>

<main id="main-content" class="w-home">
  <Poster
    title="You’re offline"
    sub="This page isn’t saved yet, but search still works, and so does every page you’ve already visited."
    glyph="📡"
  />
  <CategoryWall locale="en" />
</main>

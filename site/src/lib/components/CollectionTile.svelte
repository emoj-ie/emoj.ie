<script lang="ts">
  import { page } from '$app/state';

  let { slug, title, glyphs }: { slug: string; title: string; glyphs: string[] } = $props();
</script>

<a
  class="blk col collection-card"
  href="{page.params.lang === 'ga' ? '/ga' : ''}/collections/{slug}/"
  ><b class={{ long: /\S{13}/.test(title) }}>{title}</b><span class="q e" aria-hidden="true"
    >{#each glyphs as g (g)}<span>{g}</span>{/each}</span
  ></a
>

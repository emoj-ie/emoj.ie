<script lang="ts">
  import { page } from '$app/state';

  let {
    slug,
    title,
    a,
    b,
    world,
  }: { slug: string; title: string; a: string; b: string; world: string } = $props();
</script>

<a class="blk cmp w-{world}" href="{page.params.lang === 'ga' ? '/ga' : ''}/compare/{slug}/"
  ><i class="e" aria-hidden="true">{a}</i><i class="e" aria-hidden="true">{b}</i><b>{title}</b></a
>

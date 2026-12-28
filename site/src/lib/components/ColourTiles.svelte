<script lang="ts">
  /** The ten colours, and two neighbours so the last row is always full. */
  import { COLOURS } from '#lib/discovery/colours';
  import { t, type Locale } from '#lib/i18n/messages';

  let { locale, also }: { locale: Locale; also: 'collections' | 'hearts' | 'none' } = $props();

  const prefix = $derived(locale === 'ga' ? '/ga' : '');
  const hearts = { href: '/heart-emoji-meanings/', label: 'heartMeanings', glyphs: '❤️ 💛 💚 💙' };
  const collections = { href: '/collections/', label: 'collectionsTitle', glyphs: '🎁 🎄 🎂 🎓' };
  const index = { href: '/emoji-by-colour/', label: 'byColour', glyphs: '🔴 🟡 🟢 🔵' };
  const links = $derived(
    (also === 'collections'
      ? [index, hearts]
      : also === 'hearts'
        ? [index, collections]
        : [hearts, collections]) as { href: string; label: 'byColour'; glyphs: string }[]
  );
</script>

{#snippet tile(href: string, name: string, glyphs: string[])}
  <a class="blk col colour-card" href="{prefix}{href}"
    ><b class={{ long: /\S{13}/.test(name) }}>{name}</b><span class="q e" aria-hidden="true"
      >{#each glyphs as g (g)}<span>{g}</span>{/each}</span
    ></a
  >
{/snippet}

<div class="tiles">
  {#each COLOURS as c (c.slug)}
    {@render tile(`/emoji-by-colour/${c.slug}/`, c[locale].title, c.preview.split(' '))}
  {/each}
  {#each links as l (l.href)}
    {@render tile(l.href, t(locale, l.label), l.glyphs.split(' '))}
  {/each}
</div>

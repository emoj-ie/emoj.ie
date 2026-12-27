<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Glyph from '#lib/components/Glyph.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';
  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const main = $derived(data.categories.filter((c) => c.world !== 'extra'));
  const emojiCount = $derived(main.reduce((n, c) => n + c.count, 0).toLocaleString('en-IE'));
  const groupCount = $derived(main.reduce((n, c) => n + c.groups.length, 0));
  const title = $derived(
    ga ? 'Gach catagóir emoji | emoj.ie' : 'All emoji categories — browse every group | emoj.ie'
  );
  const description = $derived(
    ga
      ? `${emojiCount} emoji i ${main.length} gcatagóir agus ${groupCount} grúpa, réidh le cóipeáil.`
      : `All ${emojiCount} emoji in ${main.length} categories and ${groupCount} groups, from happy faces to country flags. Tap any emoji to copy it.`
  );
  const canonicalUrl = $derived(`https://emoj.ie${ga ? '/ga' : ''}/categories/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);

  /**
   * The heading takes whatever makes the last row of a three-column grid
   * come out full: 2×2, 2×1 or a whole row.
   */
  const heading = (n: number) => ['1/span 3', '1/span 2', '2/span 2'][n % 3];
  /** Same idea on wide screens, with the heading as a column on the left. */
  const wide = (n: number) => [8, 6, 7, 5, 4, 3].find((c) => n % c === 0) ?? Math.min(n + 1, 6);
  const widow = (n: number) => (wide(n) - (n % wide(n))) % wide(n);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="idx w-home">
  <Poster
    title={t(data.locale, 'allCategories')}
    sub={ga
      ? `${emojiCount} emoji, ${groupCount} grúpa`
      : `${emojiCount} emoji in ${groupCount} groups`}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'categories') },
    ]}
  />
  <Rail items={data.categories.map((c) => ({ href: `#${c.key}`, glyph: c.glyph, name: c.name }))} />
  {#each data.categories as c (c.key)}
    <section
      class="grp w-{c.world}"
      id={c.key}
      aria-labelledby="h-{c.key}"
      style="--gh:span {heading(c.groups.length)};--dc:{wide(c.groups.length)};--dr:{Math.ceil(
        c.groups.length / wide(c.groups.length)
      )};--dx:{1 + widow(c.groups.length)}"
    >
      <a class="gh" href={c.href}>
        <h2 id="h-{c.key}">{c.name}</h2>
        <p>
          {#if c.key === 'extras-openmoji'}
            {ga ? `${c.count} pictiúr` : `${c.count} pictures to download`}
          {:else}{c.count} emoji{/if}
        </p>
        <span class="e" aria-hidden="true">{c.glyph}</span>
      </a>
      {#each c.groups as g (g.key)}
        <a class="s" href="{c.href}{g.key}/"
          ><span class="se"
            >{#each g.samples as tile (tile[1])}<Glyph {tile} />{/each}</span
          ><small>{g.count}</small><b>{g.name}</b></a
        >
      {/each}
    </section>
  {/each}
</main>

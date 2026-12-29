<script lang="ts">
  import Names from '#lib/components/Names.svelte';
  import LinkChoice from '#lib/components/LinkChoice.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import TextSets from '#lib/components/TextSets.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`https://emoj.ie${ga ? '/ga' : ''}${data.path}`);
  const index = $derived({
    name: t(data.locale, 'combinations'),
    href: `${ga ? '/ga' : ''}/emoji-combinations/`,
  });
  const heading = $derived(ga ? `${index.name}: ${data.name}` : `${data.name} emoji combinations`);
  const title = $derived(
    ga
      ? `${heading} ${data.pairs[0]} le cóipeáil | emoj.ie`
      : `${heading} to copy${data.name.length > 14 ? '' : ' and paste'}: ${data.pairs[0]} | emoj.ie`
  );
  const count = $derived(data.pairs.length + data.threes.length);
  const some = $derived([...data.pairs.slice(0, 4), ...data.threes.slice(0, 3)].join('  '));
  const description = $derived(
    ga
      ? `${count} teaglaim emoji le cóipeáil agus greamú le tapáil amháin. ${data.name}: ${some}`
      : `${count} ${data.name.toLowerCase().replace('ireland', 'Ireland').replace('christmas', 'Christmas')} emoji combinations to copy and paste with one tap: ${some}`
  );
  const sets = $derived([
    { id: 'two', name: ga ? 'Dhá emoji' : 'Two emoji', items: data.pairs },
    { id: 'three', name: ga ? 'Trí emoji' : 'Three emoji', items: data.threes },
  ]);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: index.name, url: `${home}emoji-combinations/` },
      { name: data.name, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="split w-{data.world}">
  <div class="side">
    <div class="in">
      <Poster
        title={heading}
        sub={t(data.locale, 'tapToCopy')}
        glyph={data.glyph}
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
          { label: index.name, href: index.href },
          { label: data.name },
        ]}
      />
      <Rail items={data.siblings} current="{ga ? '/ga' : ''}{data.path}" />
    </div>
  </div>
  <div class="cq">
    <LinkChoice locale={data.locale} />
    <TextSets
      sets={sets.map((s) => ({ ...s, items: s.items.map((text) => [text]) }))}
      locale={data.locale}
      even
    />
    <h2>{ga ? 'Gach emoji' : 'Each emoji'}</h2>
    <Names items={data.items} world={data.world} end={index} />
  </div>
</main>

<style>
  h2 {
    padding: 12px var(--g) 11px;
    background: var(--slab);
    color: var(--slab-fg);
    font-size: 1.375rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }
</style>

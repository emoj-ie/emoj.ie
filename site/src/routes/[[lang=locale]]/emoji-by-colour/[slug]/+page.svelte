<script lang="ts">
  import Names from '#lib/components/Names.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import Rail from '#lib/components/Rail.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const prefix = $derived(ga ? '/ga' : '');
  const count = $derived(data.items.length);
  const title = $derived(
    `${data.title}: ${count} ${ga ? 'le cóipeáil agus greamú' : 'to copy and paste'} | emoj.ie`
  );
  const description = $derived(
    `${data.title}: ${count} ${ga ? 'le cóipeáil agus greamú' : 'to copy and paste'}. ${data.kinds.replace(/^./, (c) => c.toUpperCase())}.`
  );
  const home = $derived(`https://emoj.ie${prefix}/`);
  const canonicalUrl = $derived(`https://emoj.ie${prefix}${data.path}`);
  const index = $derived({
    name: t(data.locale, 'byColour'),
    href: `${prefix}/emoji-by-colour/`,
  });
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: index.name, url: `${home}emoji-by-colour/` },
      { name: data.title, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="split w-{data.world}">
  <div class="side">
    <div class="in">
      <Poster
        title={data.title}
        sub={t(data.locale, 'tapToCopy')}
        glyph={data.items[0][0]}
        crumbs={[
          { label: t(data.locale, 'breadcrumbHome'), href: `${prefix}/` },
          { label: index.name, href: index.href },
          { label: data.name },
        ]}
      />
      <Rail items={data.siblings} current="{prefix}{data.path}" />
    </div>
  </div>
  <div class="cq">
    <Names items={data.items} world={data.world} end={index} />
  </div>
</main>

<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Names from '#lib/components/Names.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';
  import { versionTitle, versionIntro, VERSION_YEARS } from '#lib/data/version-info';
  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const title = $derived(
    ga ? `Emoji nua in Emoji ${data.version} | emoj.ie` : versionTitle(data.version)
  );
  const intro = $derived(
    ga
      ? `Tháinig ${data.items.length} emoji nua in Emoji ${data.version}. Gach ceann réidh le cóipeáil.`
      : versionIntro(data.version, data.items.length)
  );
  const description = $derived(intro);
  const canonicalUrl = $derived(
    `${SITE_URL}${ga ? '/ga' : ''}/new/emoji-${data.version.replace('.', '-')}/`
  );
  const year = $derived(VERSION_YEARS[data.version]);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, intro, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-food-drink">
  <Poster
    title={ga ? `Emoji nua in Emoji ${data.version}` : `New emoji in Emoji ${data.version}`}
    sub={year ? `${data.items.length} emoji · ${year}` : `${data.items.length} emoji`}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: t(data.locale, 'whatsNew'), href: ga ? '/ga/new/' : '/new/' },
      { label: `Emoji ${data.version}` },
    ]}
  />
  <div class="cq">
    <Names
      items={data.items}
      world="food-drink"
      end={{ name: t(data.locale, 'whatsNew'), href: ga ? '/ga/new/' : '/new/' }}
    />
  </div>
  <p class="say">{intro}</p>
</main>

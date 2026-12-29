<script lang="ts">
  import Cards from '#lib/components/Cards.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(t(data.locale, 'messages'));
  const title = $derived(
    ga
      ? 'Teachtaireachtaí emoji le cóipeáil | emoj.ie'
      : 'Messages with emoji to copy and paste | emoj.ie'
  );
  const description = $derived(
    ga
      ? 'Teachtaireachtaí le hemoji, i nGaeilge agus i mBéarla: an Athbhliain, breithlá, an Nollaig, maidin mhaith, oíche mhaith agus eile.'
      : 'Messages with emoji, ready to send: New Year, birthday, thank you, good luck, good morning, good night, love, sorry and more, in English and Irish.'
  );
  const home = $derived(`https://emoj.ie${ga ? '/ga' : ''}/`);
  const canonicalUrl = $derived(`${home}emoji-messages/`);
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: heading, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-home">
  <Poster
    title={heading}
    sub={ga ? 'I nGaeilge agus i mBéarla.' : 'Ready to send, in English and Irish.'}
    glyph="💬"
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: heading },
    ]}
  />
  <Cards cards={data.cards} />
</main>

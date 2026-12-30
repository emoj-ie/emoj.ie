<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import LinkChoice from '#lib/components/LinkChoice.svelte';
  import MessageList from '#lib/components/MessageList.svelte';
  import Cards from '#lib/components/Cards.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { shareLink } from '#lib/state/share-link.svelte';
  import { breadcrumbSchema, fitting, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const theme = $derived(data.theme);
  const heading = $derived(ga ? theme.name : `${theme.name} messages`);
  const title = $derived(
    ga
      ? fitting(
          `${theme.name}: teachtaireachtaí emoji le cóipeáil | emoj.ie`,
          `${theme.name}: teachtaireachtaí | emoj.ie`
        )
      : `${theme.name} messages with emoji to copy and paste | emoj.ie`
  );
  const description = $derived(
    ga
      ? `Teachtaireachtaí le hemoji le cóipeáil: ${theme.messages.slice(0, 2).join(' ')}`
      : `${theme.name} messages with emoji. Tap one to copy it: ${theme.messages.slice(0, 2).join(' ')}`
  );
  const root = $derived(`${ga ? '/ga' : ''}/`);
  const home = $derived(`https://emoj.ie${root}`);
  const canonicalUrl = $derived(`${home}emoji-messages/${theme.slug}/`);
  // Nobody wants a website's name under their condolences.
  const linkable = $derived(theme.slug !== 'sympathy');
  const link = $derived(linkable && shareLink.on ? canonicalUrl : '');
  const jsonLd = $derived([
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t(data.locale, 'breadcrumbHome'), url: home },
      { name: t(data.locale, 'messages'), url: `${home}emoji-messages/` },
      { name: heading, url: canonicalUrl },
    ]),
  ]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-{theme.world}">
  <Poster
    title={heading}
    sub={t(data.locale, 'tapToCopy')}
    glyph={theme.glyph}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: root },
      { label: t(data.locale, 'messages'), href: `${root}emoji-messages/` },
      { label: heading },
    ]}
  />
  {#if linkable}
    <LinkChoice locale={data.locale} />
  {/if}
  <MessageList items={theme.messages} locale={data.locale} {link} />
  {#if data.hasCombinations}
    <h2>
      <a href="{root}emoji-combinations/{theme.slug}/"
        >{t(data.locale, 'combinations')}: {theme.name}<Icon name="arrow" /></a
      >
    </h2>
  {/if}
  <h2>{t(data.locale, 'messages')}</h2>
  <Cards cards={data.cards} />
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
  h2 + h2 {
    border-top: 1px solid var(--bg);
  }
  h2 a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: -12px calc(var(--g) * -1) -11px;
    padding: 12px var(--g) 11px;
    color: inherit;
  }
  h2 a:hover {
    background: var(--sun);
    color: var(--ink);
  }
</style>

<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import MessageList from '#lib/components/MessageList.svelte';
  import { onMount } from 'svelte';
  import Cards from '#lib/components/Cards.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { t } from '#lib/i18n/messages';
  import { loadShareLink, shareLink } from '#lib/state/share-link.svelte';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const theme = $derived(data.theme);
  const heading = $derived(ga ? theme.ga : `${theme.en} messages`);
  const title = $derived(
    ga
      ? `${theme.ga}: teachtaireachtaí emoji le cóipeáil | emoj.ie`
      : `${theme.en} messages with emoji to copy and paste | emoj.ie`
  );
  const description = $derived(
    ga
      ? `Teachtaireachtaí le hemoji le cóipeáil: ${theme.irish[0][0]} ${theme.irish[1][0]} I nGaeilge agus i mBéarla.`
      : `${theme.en} messages with emoji, in English and Irish. Tap one to copy it: ${theme.english[0]}`
  );
  const root = $derived(`${ga ? '/ga' : ''}/`);
  const home = $derived(`https://emoj.ie${root}`);
  const canonicalUrl = $derived(`${home}emoji-messages/${theme.slug}/`);
  // Nobody wants a website's name under their condolences.
  const linkable = $derived(theme.slug !== 'sympathy');
  const link = $derived(linkable && shareLink.on ? canonicalUrl : '');
  onMount(loadShareLink);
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

{#snippet english()}
  <h2>{ga ? 'I mBéarla' : 'In English'}</h2>
  <MessageList items={theme.english.map((m) => [m])} lang="en" locale={data.locale} {link} />
{/snippet}
{#snippet irish()}
  <h2>{ga ? 'I nGaeilge' : 'In Irish'}</h2>
  <MessageList items={theme.irish} lang="ga" locale={data.locale} {link} />
{/snippet}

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
    <label class="with-link"
      ><input type="checkbox" bind:checked={shareLink.on} />{t(data.locale, 'shareLink')}</label
    >
  {/if}
  {#if ga}{@render irish()}{@render english()}{:else}{@render english()}{@render irish()}{/if}
  {#if data.hasCombinations}
    <h2>
      <a href="{root}emoji-combinations/{theme.slug}/"
        >{t(data.locale, 'combinations')}: {theme[data.locale]}<Icon name="arrow" /></a
      >
    </h2>
  {/if}
  <h2>{t(data.locale, 'messages')}</h2>
  <Cards cards={data.cards} />
</main>

<style>
  .with-link {
    display: none;
  }
  @media (hover: none) and (pointer: coarse) {
    .with-link {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 48px;
      padding: 4px var(--g);
      font-weight: 600;
    }
  }
  input {
    flex: none;
    width: 22px;
    height: 22px;
    accent-color: var(--fg);
  }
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

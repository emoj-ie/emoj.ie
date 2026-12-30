<script lang="ts">
  import { onMount } from 'svelte';
  import MeaningList from '#lib/components/MeaningList.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { tileHref } from '#lib/data/tiles';
  import { dublinDateString } from '#lib/discovery/eotd';
  import type { Meaning } from '#lib/discovery/meaning-sets';
  import { t } from '#lib/i18n/messages';
  import { tapTile } from '#lib/utils/tap';
  import { breadcrumbSchema, organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const title = 'Emoji of the day: every day of the year | emoj.ie';
  const description =
    'An emoji for every day of the year and the reason for it, from Penguin Awareness Day to World Emoji Day. Tap one to copy it.';
  const canonicalUrl = 'https://emoj.ie/emoji-of-the-day/';
  const jsonLd = [
    organizationSchema(),
    webPageSchema(title, description, canonicalUrl),
    breadcrumbSchema([
      { name: t('en', 'breadcrumbHome'), url: 'https://emoj.ie/' },
      { name: t('en', 'emojiOfTheDay'), url: canonicalUrl },
    ]),
  ];

  // The page is built once, so only the visitor's own clock knows the date.
  let today = $state.raw<Meaning>();
  onMount(() => {
    const [year, month, day] = dublinDateString().split('-').map(Number);
    const words = new Intl.DateTimeFormat('en-IE', { timeZone: 'UTC', dateStyle: 'long' }).format(
      new Date(Date.UTC(year, month - 1, day))
    );
    const moved = data.moving.find((m) => m.when!.split(' and ').includes(words));
    today = moved ?? data.months[month - 1].items[day - 1];
  });
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="w-activities">
  <Poster
    title={t('en', 'emojiOfTheDay')}
    sub="One for every day of the year, and why"
    glyph="📅"
    crumbs={[{ label: t('en', 'breadcrumbHome'), href: '/' }, { label: t('en', 'emojiOfTheDay') }]}
  />
  <section class="blk day" aria-label="Today">
    <h2>Today</h2>
    {#if today}
      <p><b>{today.tile[2]}</b>{today.meaning}</p>
      <span class="e" aria-hidden="true">{today.tile[0]}</span>
      <div>
        <button onclick={(e) => tapTile(today!.tile, e.currentTarget, 'discovery', 'activities')}
          >{t('en', 'copy')}</button
        >
        <a href={tileHref(today.tile, false)}>About it</a>
      </div>
    {/if}
  </section>
  <nav class="jump" aria-label="On this page">
    {#each data.months as m (m.name)}<a href="#{m.name.toLowerCase()}">{m.name}</a>{/each}
  </nav>
  {#each data.months as m (m.name)}
    <h2 class="month" id={m.name.toLowerCase()}>{m.name}</h2>
    <MeaningList items={m.items} locale="en" world="activities" />
  {/each}
  <h2 class="month" id="moving">Days that move</h2>
  <MeaningList items={data.moving} locale="en" world="activities" />
</main>

<style>
  .day {
    height: 224px;
  }
  .jump {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
    background: var(--line);
  }
  .jump a {
    display: grid;
    place-items: center;
    min-height: 48px;
    background: var(--bg);
    font-weight: 700;
  }
  .jump a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .month {
    padding: 12px var(--g) 11px;
    background: var(--slab);
    color: var(--slab-fg);
    font-size: 1.375rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.1;
    /* No row of links stays under the header here. */
    scroll-margin-top: -54px;
  }
  @media (width >= 640px) {
    .jump {
      grid-template-columns: repeat(6, 1fr);
    }
  }
  @media (width >= 1000px) {
    .jump {
      grid-template-columns: repeat(12, 1fr);
    }
  }
  @media (width >= 1000px) {
    .month {
      scroll-margin-top: 0;
    }
  }
</style>

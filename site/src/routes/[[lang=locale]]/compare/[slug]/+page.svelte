<script lang="ts">
  import EmojiImage from '#lib/components/EmojiImage.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import Poster from '#lib/components/Poster.svelte';
  import { tapEmoji } from '#lib/utils/tap';
  import { t } from '#lib/i18n/messages';
  import { organizationSchema, webPageSchema } from '#lib/utils/seo';

  let { data } = $props();

  const SITE_URL = 'https://emoj.ie';
  const ga = $derived(data.locale === 'ga');
  const prefix = $derived(ga ? '/ga' : '');
  const title = $derived(`${data.title}: ${ga ? 'an difríocht' : 'the difference'} | emoj.ie`);
  const description = $derived(
    ga
      ? `${data.a.emoji} ${data.a.annotation} nó ${data.b.emoji} ${data.b.annotation}? An difríocht eatarthu agus cathain ba cheart gach ceann a úsáid.`
      : `${data.a.emoji} ${data.a.annotation} or ${data.b.emoji} ${data.b.annotation}? The visual difference and when to use each.`
  );
  const canonicalUrl = $derived(`${SITE_URL}${prefix}/compare/${data.slug}/`);
  const jsonLd = $derived([organizationSchema(), webPageSchema(title, description, canonicalUrl)]);
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="versus w-{data.a.group}">
  <div class="two">
    {#each [data.a, data.b] as side (side.hexLower)}
      <div>
        <button
          class="e"
          aria-label="{t(data.locale, 'copy')} {side.annotation}"
          onclick={() =>
            tapEmoji({ ...side, href: side.detailRoute, world: data.a.group }, 'detail')}
          >{#if side.picture}<EmojiImage
              hex={side.hexLower}
              emoji={side.emoji}
              loading="eager"
            />{:else}{side.emoji}{/if}</button
        >
        <a href={side.detailRoute}><b>{side.annotation}</b></a>
      </div>
    {/each}
  </div>
  <Poster
    title={data.title}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: `${prefix}/` },
      { label: t(data.locale, 'compare'), href: `${prefix}/compare/` },
      { label: data.title },
    ]}
  />
  <section class="say">
    <h2>{ga ? 'Cad é an difríocht?' : 'What’s the difference?'}</h2>
    <p class="compare-difference">{data.difference}</p>
  </section>
  <section class="more-info">
    {#each [data.a, data.b] as side (side.hexLower)}
      <div>
        <h2>
          {#if !side.picture}<span aria-hidden="true">{side.emoji}</span>{/if}
          <b>{side.annotation}</b>
        </h2>
        <p>{side.meaning}</p>
      </div>
    {/each}
  </section>
</main>

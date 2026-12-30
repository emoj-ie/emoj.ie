<script lang="ts">
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { webPageSchema } from '#lib/utils/seo';

  import { t } from '#lib/i18n/messages';

  let { data } = $props();

  const ga = $derived(data.locale === 'ga');
  const heading = $derived(ga ? 'Ceadúnú agus aitheantas' : 'Licensing & attribution');
  const title = $derived(`${ga ? heading : 'Licensing & Attribution'} | emoj.ie`);
  const description = $derived(
    ga
      ? 'Cá as a dtagann na pictiúir emoji agus na sonraí ar emoj.ie, agus na ceadúnais atá orthu: emoj.ie, OpenMoji, Twemoji, Fluent, Noto, EmojiTwo agus Unicode CLDR.'
      : 'Where the emoji artwork and data on emoj.ie come from, and the licenses they carry: emoj.ie, OpenMoji, Twemoji, Fluent, Noto, EmojiTwo and Unicode CLDR.'
  );
  const canonicalUrl = $derived(`https://emoj.ie${ga ? '/ga' : ''}/about/licensing/`);
  const jsonLd = $derived([webPageSchema(heading, description, canonicalUrl)]);

  const sources = [
    {
      name: 'emoj.ie',
      what: 'The emoj.ie style. © 2026 emoj.ie, all rights reserved.',
      whatGa: 'An stíl emoj.ie. © 2026 emoj.ie, gach ceart ar cosaint.',
      license: 'emoj.ie Emoji Licence',
      licenseGa: 'Ceadúnas Emoji emoj.ie',
      licenseUrl: '/assets/emoji/emojie/LICENSE.txt',
      note: 'Free for personal use, such as messages, posts and school work. Selling them, business use, logos and sharing the set need written permission.',
      noteGa:
        'Saor in aisce le haghaidh úsáid phearsanta, mar shampla teachtaireachtaí, postálacha agus obair scoile. Tá cead i scríbhinn de dhíth chun iad a dhíol, le haghaidh úsáid ghnó, i lógónna agus chun an tacar a roinnt.',
    },
    {
      name: 'OpenMoji',
      what: 'The emoji pictures on this site. Other emoji are shown in your device’s own font, or in the style you pick.',
      whatGa:
        'Na pictiúir emoji ar an suíomh seo. Taispeántar emoji eile i gcló do ghléis féin, nó sa stíl a roghnaíonn tú.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://openmoji.org',
      sourceLabel: 'openmoji.org',
      note: 'All emojis designed by OpenMoji, the open-source emoji and icon project. OpenMoji is a project of HfG Schwäbisch Gmünd. Changed here: ⮏ (2B8F) is mirrored.',
      noteGa:
        'All emojis designed by OpenMoji, the open-source emoji and icon project. OpenMoji is a project of HfG Schwäbisch Gmünd. Athraithe anseo: tá ⮏ (2B8F) iompaithe ina íomhá scátháin.',
    },
    {
      name: 'Twemoji',
      what: 'The Twemoji style.',
      whatGa: 'An stíl Twemoji.',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://github.com/jdecked/twemoji',
      sourceLabel: 'github.com/jdecked/twemoji',
      note: 'Copyright Twitter, Inc and other contributors.',
    },
    {
      name: 'Fluent Emoji',
      what: 'The Fluent and Fluent flat styles.',
      whatGa: 'Na stíleanna Fluent agus Fluent flat.',
      license: 'MIT',
      licenseUrl: '/assets/emoji/fluent/LICENSE.txt',
      sourceUrl: 'https://github.com/microsoft/fluentui-emoji',
      sourceLabel: 'github.com/microsoft/fluentui-emoji',
      note: 'Copyright Microsoft Corporation.',
    },
    {
      name: 'Noto Emoji',
      what: 'The Noto style.',
      whatGa: 'An stíl Noto.',
      license: 'Apache 2.0',
      licenseUrl: '/assets/emoji/noto/LICENSE.txt',
      sourceUrl: 'https://github.com/googlefonts/noto-emoji',
      sourceLabel: 'github.com/googlefonts/noto-emoji',
      note: 'Copyright Google LLC.',
    },
    {
      name: 'EmojiTwo',
      what: 'The EmojiTwo style.',
      whatGa: 'An stíl EmojiTwo.',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://github.com/EmojiTwo/emojitwo',
      sourceLabel: 'github.com/EmojiTwo/emojitwo',
      note: 'Based on EmojiOne 2.',
    },
    {
      name: 'Unicode CLDR',
      what: 'Emoji names, keywords and groupings.',
      whatGa: 'Ainmneacha, eochairfhocail agus grúpaí emoji.',
      license: 'Unicode License V3',
      licenseUrl: 'https://www.unicode.org/license.txt',
      sourceUrl: 'https://cldr.unicode.org',
      sourceLabel: 'cldr.unicode.org',
      note: 'CLDR is the Unicode Consortium’s Common Locale Data Repository.',
    },
    {
      name: 'emoj.ie site code',
      nameGa: 'Cód an tsuímh emoj.ie',
      what: 'The code for this site.',
      whatGa: 'Cód an tsuímh seo.',
      license: 'MIT',
      licenseUrl: 'https://github.com/emoj-ie/emoj.ie/blob/main/LICENSE',
      sourceUrl: 'https://github.com/emoj-ie/emoj.ie',
      sourceLabel: 'github.com/emoj-ie/emoj.ie',
      note: 'Covers the code only. The artwork and data keep the licenses above.',
      noteGa:
        'Baineann sé seo leis an gcód amháin. Tá a gceadúnais féin, thuas, ar na pictiúir agus ar na sonraí.',
    },
  ];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} alternates={data.alternates} />

<main id="main-content" class="w-home">
  <Poster
    title={heading}
    crumbs={[
      { label: t(data.locale, 'breadcrumbHome'), href: ga ? '/ga/' : '/' },
      { label: ga ? 'Ceadúnú' : 'Licensing' },
    ]}
  />
  <article class="prose">
    <p class="about-lede">
      {ga
        ? 'Na pictiúir, na sonraí agus an cód a úsáidtear ar emoj.ie, agus an ceadúnas atá ar gach ceann.'
        : 'The artwork, data and code used on emoj.ie, and the license each one carries.'}
    </p>

    {#each sources as source (source.name)}
      <section class="license-source">
        <h2>{(ga && source.nameGa) || source.name}</h2>
        <p>{ga ? source.whatGa : source.what}</p>
        <ul>
          <li>
            {ga ? 'Ceadúnas' : 'License'}:
            <a href={source.licenseUrl} target="_blank" rel="noopener noreferrer"
              >{(ga && source.licenseGa) || source.license}</a
            >
          </li>
          {#if source.sourceUrl}
            <li>
              {ga ? 'Foinse' : 'Source'}:
              <a href={source.sourceUrl} target="_blank" rel="noopener noreferrer"
                >{source.sourceLabel}</a
              >
            </li>
          {/if}
        </ul>
        {#if source.note}
          <p lang={ga && !source.noteGa ? 'en' : undefined}>
            {(ga && source.noteGa) || source.note}
          </p>
        {/if}
      </section>
    {/each}
  </article>
</main>

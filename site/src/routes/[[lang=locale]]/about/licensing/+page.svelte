<script lang="ts">
  import Poster from '#lib/components/Poster.svelte';
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { webPageSchema } from '#lib/utils/seo';

  const title = 'Licensing & Attribution | emoj.ie';
  const description =
    'Where the emoji artwork and data on emoj.ie come from, and the licenses they carry: OpenMoji, Twemoji, Fluent, Noto, EmojiTwo and Unicode CLDR.';
  const canonicalUrl = 'https://emoj.ie/about/licensing/';
  const jsonLd = [webPageSchema('Licensing & Attribution', description, canonicalUrl)];

  const sources = [
    {
      name: 'OpenMoji',
      what: 'The emoji artwork on this site. Other emoji are shown in your device’s own font.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://openmoji.org',
      sourceLabel: 'openmoji.org',
      note: 'All emojis designed by OpenMoji, the open-source emoji and icon project. OpenMoji is a project of HfG Schwäbisch Gmünd.',
    },
    {
      name: 'Twemoji',
      what: 'The Twemoji style on emoji pages.',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://github.com/jdecked/twemoji',
      sourceLabel: 'github.com/jdecked/twemoji',
      note: 'Copyright Twitter, Inc and other contributors.',
    },
    {
      name: 'Fluent Emoji',
      what: 'The Fluent and Fluent flat styles on emoji pages.',
      license: 'MIT',
      licenseUrl: '/assets/emoji/fluent/LICENSE.txt',
      sourceUrl: 'https://github.com/microsoft/fluentui-emoji',
      sourceLabel: 'github.com/microsoft/fluentui-emoji',
      note: 'Copyright Microsoft Corporation.',
    },
    {
      name: 'Noto Emoji',
      what: 'The Noto style on emoji pages.',
      license: 'Apache 2.0',
      licenseUrl: '/assets/emoji/noto/LICENSE.txt',
      sourceUrl: 'https://github.com/googlefonts/noto-emoji',
      sourceLabel: 'github.com/googlefonts/noto-emoji',
      note: 'Copyright Google LLC.',
    },
    {
      name: 'EmojiTwo',
      what: 'The EmojiTwo style on emoji pages.',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl: 'https://github.com/EmojiTwo/emojitwo',
      sourceLabel: 'github.com/EmojiTwo/emojitwo',
      note: 'Based on EmojiOne 2.',
    },
    {
      name: 'Unicode CLDR',
      what: 'Emoji names, keywords and groupings.',
      license: 'Unicode License V3',
      licenseUrl: 'https://www.unicode.org/license.txt',
      sourceUrl: 'https://cldr.unicode.org',
      sourceLabel: 'cldr.unicode.org',
      note: 'CLDR is the Unicode Consortium’s Common Locale Data Repository.',
    },
    {
      name: 'emoj.ie site code',
      what: 'The code for this site.',
      license: 'MIT',
      licenseUrl: 'https://github.com/emoj-ie/emoj.ie/blob/main/LICENSE',
      sourceUrl: 'https://github.com/emoj-ie/emoj.ie',
      sourceLabel: 'github.com/emoj-ie/emoj.ie',
      note: 'Covers the code only. The artwork and data keep the licenses above.',
    },
  ];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="w-home">
  <Poster
    title="Licensing & attribution"
    crumbs={[{ label: 'Home', href: '/' }, { label: 'Licensing' }]}
  />
  <article class="prose">
    <p class="about-lede">
      The artwork, data and code used on emoj.ie, and the license each one carries.
    </p>

    {#each sources as source (source.name)}
      <section class="license-source">
        <h2>{source.name}</h2>
        <p>{source.what}</p>
        <ul>
          <li>
            License:
            <a href={source.licenseUrl} target="_blank" rel="noopener noreferrer"
              >{source.license}</a
            >
          </li>
          <li>
            Source:
            <a href={source.sourceUrl} target="_blank" rel="noopener noreferrer"
              >{source.sourceLabel}</a
            >
          </li>
        </ul>
        <p>{source.note}</p>
      </section>
    {/each}
  </article>
</main>

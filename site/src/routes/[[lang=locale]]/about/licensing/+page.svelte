<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
  import { webPageSchema, breadcrumbSchema } from '#lib/utils/seo';

  const title = 'Licensing & Attribution | emoj.ie';
  const description =
    'Where the emoji artwork and data on emoj.ie come from, and the licenses they carry: OpenMoji (CC BY-SA 4.0), Unicode CLDR, and MIT-licensed site code.';
  const canonicalUrl = 'https://emoj.ie/about/licensing/';
  const jsonLd = [
    webPageSchema('Licensing & Attribution', description, canonicalUrl),
    breadcrumbSchema([
      { name: 'Home', url: 'https://emoj.ie/' },
      { name: 'Licensing & Attribution', url: canonicalUrl },
    ]),
  ];

  const sources = [
    {
      name: 'OpenMoji',
      what: 'The emoji artwork we serve: flags, the newest emoji, OpenMoji’s own extras, and the OpenMoji version on every emoji page. The other emoji you see are drawn by your own device’s emoji font.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://openmoji.org',
      sourceLabel: 'openmoji.org',
      note: 'OpenMoji is a project of HfG Schwäbisch Gmünd. Attribution is a requirement of the license, and a pleasure besides — thank you, OpenMoji folks.',
    },
    {
      name: 'Unicode CLDR',
      what: 'The emoji names, keywords, and groupings that power browsing and search.',
      license: 'Unicode License V3',
      licenseUrl: 'https://www.unicode.org/license.txt',
      sourceUrl: 'https://cldr.unicode.org',
      sourceLabel: 'cldr.unicode.org',
      note: 'CLDR is the Unicode Consortium’s Common Locale Data Repository.',
    },
    {
      name: 'emoj.ie site code',
      what: 'The code that builds and runs this site.',
      license: 'MIT',
      licenseUrl: 'https://github.com/emoj-ie/emoj.ie/blob/main/LICENSE',
      sourceUrl: 'https://github.com/emoj-ie/emoj.ie',
      sourceLabel: 'github.com/emoj-ie/emoj.ie',
      note: 'The MIT license covers the code only — not the emoji artwork and not the Unicode data, which keep their own licenses above.',
    },
  ];
</script>

<SeoHead {title} {description} {canonicalUrl} {jsonLd} />

<main id="main-content" class="page-main">
  <article class="about-page">
    <h1>Licensing &amp; attribution</h1>
    <p class="about-lede">
      emoj.ie is built on other people’s generous work. Here’s exactly what we use, where it comes
      from, and the license each piece carries.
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

    <section class="license-source">
      <h2>What you won’t find here</h2>
      <p>
        The emoji artwork made by platform vendors — Apple, Samsung, WhatsApp, Google, and friends —
        is their copyrighted work, and we don’t have a license to reproduce it. So it never appears
        on this site or in anything we derive from it (social cards, images, merchandise). When we
        talk about how an emoji looks on different platforms, we do it in words.
      </p>
      <p>
        One more note for the curious: OpenMoji’s CC BY-SA 4.0 is a <em>ShareAlike</em> license, so anything
        we make from OpenMoji artwork carries the same license. That’s why physical goods, if we ever
        make any, would use differently-licensed artwork — never a quiet relicensing.
      </p>
    </section>
  </article>
</main>

<style>
  .about-page {
    display: grid;
    gap: 2rem;
    max-width: 44rem;
  }

  .about-lede {
    font-size: 1.15rem;
  }

  .license-source {
    display: grid;
    gap: 0.6rem;
  }

  .license-source ul {
    margin: 0;
    padding-inline-start: 1.2rem;
  }
</style>

<script lang="ts">
  /**
   * Links to everything, plus the attribution OpenMoji's licence requires on
   * every page.
   */
  import { page } from '$app/state';
  import { t, localeFromParam } from '#lib/i18n/messages';

  const year = new Date().getFullYear();
  const locale = $derived(localeFromParam(page.params.lang));
  const prefix = $derived(locale === 'ga' ? '/ga' : '');
</script>

<footer>
  <nav aria-label={locale === 'ga' ? 'Buntásc' : 'Footer'}>
    <a href="{prefix}/categories/">{t(locale, 'categories')}</a>
    <a href="{prefix}/new/">{t(locale, 'whatsNew')}</a>
    <a href="{prefix}/collections/">{t(locale, 'collectionsTitle')}</a>
    <a href="{prefix}/compare/">{t(locale, 'compare')}</a>
    <a href="{prefix}/emoji-combinations/">{t(locale, 'combinations')}</a>
    <a href="{prefix}/emoji-messages/">{t(locale, 'messages')}</a>
    <a href="{prefix}/text-faces/">{t(locale, 'textFaces')}</a>
    <a href="{prefix}/text-symbols/">{t(locale, 'textSymbols')}</a>
    <a href="{prefix}/emoji-meanings/">{t(locale, 'emojiMeanings')}</a>
    <a href="{prefix}/emoji-by-colour/">{t(locale, 'byColour')}</a>
    <a href="{prefix}/heart-emoji-meanings/">{t(locale, 'heartMeanings')}</a>
    <a href="{prefix}/how-to-type-emoji/">{t(locale, 'howToType')}</a>
    <a href="{prefix}/favourites/">{t(locale, 'favourites')}</a>
    <a href="{prefix}/about/licensing/">{locale === 'ga' ? 'Ceadúnú' : 'Licensing'}</a>
  </nav>
  <p>
    {locale === 'ga' ? 'Saothar ealaíne emoji:' : 'Emoji artwork:'}
    <a href="https://openmoji.org" target="_blank" rel="noopener noreferrer">OpenMoji</a>,
    <a
      href="https://creativecommons.org/licenses/by-sa/4.0/"
      target="_blank"
      rel="noopener noreferrer">CC BY-SA 4.0</a
    >
  </p>
  <p>© {year} emoj.ie</p>
</footer>

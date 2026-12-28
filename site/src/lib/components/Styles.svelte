<script lang="ts">
  /** One emoji as each free pack draws it: copy the picture, or save the file. */
  import { onMount } from 'svelte';
  import EmojiImage from '#lib/components/EmojiImage.svelte';
  import { STYLES, styleSrc, type StyleKey } from '#lib/data/styles';
  import { t, type Locale } from '#lib/i18n/messages';
  import { getStyle, setStyle } from '#lib/state/style.svelte';
  import { showMessage } from '#lib/state/bar.svelte';
  import { track } from '#lib/analytics';
  import { copyPicture, savePng } from '#lib/utils/copy-picture';

  let {
    styles,
    tonedStyles = [],
    tonedHex = '',
    hex,
    emoji,
    file,
    locale,
  }: {
    styles: StyleKey[];
    /** Styles that also draw its skin tones, and the one now chosen. */
    tonedStyles?: StyleKey[];
    tonedHex?: string;
    hex: string;
    emoji: string;
    file: string;
    locale: Locale;
  } = $props();

  // The page is built without a tone, and waking it up leaves its pictures
  // alone: a remembered tone has to arrive as a change.
  let awake = $state(false);
  onMount(() => {
    awake = true;
  });

  const srcOf = (style: StyleKey) =>
    styleSrc(style, awake && tonedHex && tonedStyles.includes(style) ? tonedHex : hex);

  let copied = $state('');

  async function copy(style: StyleKey) {
    if (!(await copyPicture(srcOf(style)))) return showMessage(t(locale, 'copyBlocked'));
    copied = style;
    track('copy', { format: 'picture', source: 'detail', locale });
    setTimeout(() => copied === style && (copied = ''), 1500);
  }

  async function png(style: StyleKey) {
    const saved = await savePng(srcOf(style), `${file}-${style}`);
    showMessage(t(locale, saved ? 'saved' : 'saveFailed'));
  }
</script>

<section class="sty" style="--n:{styles.length}" aria-label={t(locale, 'styles')} data-keep>
  <h2>{t(locale, 'styles')}</h2>
  {#each styles as style (style)}
    <div class="st">
      <EmojiImage {hex} {emoji} src={srcOf(style)} size={72} />
      <h3>{STYLES[style].name}</h3>
      <button aria-label="{t(locale, 'copy')}: {STYLES[style].name}" onclick={() => copy(style)}
        ><span aria-live="polite">{t(locale, copied === style ? 'copied' : 'copy')}</span></button
      ><button
        class="png"
        aria-label="{t(locale, 'save')} PNG: {STYLES[style].name}"
        onclick={() => png(style)}>PNG</button
      ><a
        href={srcOf(style)}
        download="{file}-{style}.svg"
        aria-label="{t(locale, 'save')} SVG: {STYLES[style].name}">SVG</a
      ><button
        class="us"
        aria-pressed={getStyle() === style}
        aria-label="{t(locale, 'useEverywhere')}: {STYLES[style].name}"
        onclick={() => setStyle(getStyle() === style ? '' : style)}
        >{t(locale, getStyle() === style ? 'inUse' : 'useEverywhere')}</button
      >
    </div>
  {/each}
</section>

<script lang="ts">
  /** Which emoji the whole site is drawn in: the device's own, or a pack's. */
  import { STYLES, styleSrc, type StyleKey } from '#lib/data/styles';
  import { getStyle, setStyle } from '#lib/state/style.svelte';
  import { t, type Locale } from '#lib/i18n/messages';

  let { locale, id }: { locale: Locale; id: string } = $props();

  const nameOf = (key: StyleKey | '') => (key ? STYLES[key].name : t(locale, 'device'));
</script>

<h2 {id}>{t(locale, 'emojiStyle')}: <b>{nameOf(getStyle())}</b></h2>
<div class="seg sp" role="group" aria-labelledby={id} data-keep>
  {#each ['', ...Object.keys(STYLES)] as (StyleKey | '')[] as key (key)}
    <button aria-label={nameOf(key)} aria-pressed={getStyle() === key} onclick={() => setStyle(key)}
      >{#if key}<img src={styleSrc(key, '1f600')} alt="" width="30" height="30" />{:else}<span
          class="e"
          aria-hidden="true">😀</span
        >{/if}<small aria-hidden="true">{nameOf(key)}</small></button
    >
  {/each}
</div>

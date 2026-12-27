<script lang="ts">
  /** The nine categories as coloured squares, each with its emoji cropped in. */
  import { CATEGORY_GLYPHS } from '#lib/data/popular';
  import { categoryShortName } from '#lib/i18n/category-short';
  import { t, type Locale } from '#lib/i18n/messages';

  let {
    locale,
    counts = {},
    except = '',
    class: cls = 'wall',
    id = undefined,
  }: {
    locale: Locale;
    counts?: Record<string, number>;
    /** Leave out the category the visitor is already in. */
    except?: string;
    class?: string;
    id?: string;
  } = $props();

  const prefix = $derived(locale === 'ga' ? '/ga' : '');
</script>

<nav class={cls} {id} aria-label={t(locale, except ? 'otherCategories' : 'categories')}>
  {#each Object.entries(CATEGORY_GLYPHS) as [key, glyph] (key)}
    {#if key !== except}
      <a class="w-{key}" href="{prefix}/{key}/"
        ><b>{categoryShortName(locale, key)}</b>{#if counts[key]}<small>{counts[key]}</small
          >{/if}<span class="e" aria-hidden="true">{glyph}</span></a
      >
    {/if}
  {/each}
</nav>

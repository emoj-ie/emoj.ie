<script lang="ts">
  /** The six lists of meanings, or the five others and the way back. */
  import { MEANING_SETS } from '#lib/discovery/meaning-sets';
  import { t, type Locale } from '#lib/i18n/messages';

  let { locale, except = '' }: { locale: Locale; except?: string } = $props();

  const prefix = $derived(locale === 'ga' ? '/ga' : '');
  const all = $derived([
    ...MEANING_SETS.map((s) => ({
      slug: s.slug,
      href: `/emoji-meanings/${s.slug}/`,
      title: s[locale].title,
      preview: s.preview,
      world: s.world,
    })),
    {
      slug: 'hearts',
      href: '/heart-emoji-meanings/',
      title: t(locale, 'heartMeanings'),
      preview: '❤️ 💛 💚 💙',
      world: 'home',
    },
  ]);
  const shown = $derived(
    except
      ? [
          ...all.filter((s) => s.slug !== except),
          {
            slug: '',
            href: '/emoji-meanings/',
            title: t(locale, 'emojiMeanings'),
            preview: '😀 👍 🐶 🍕',
            world: 'symbols',
          },
        ]
      : all
  );
</script>

<div class="tiles">
  {#each shown as s (s.href)}
    <a class="blk meaning-card w-{s.world}" href="{prefix}{s.href}"
      ><b class={{ long: /\S{13}/.test(s.title) }}>{s.title}</b><span class="q e" aria-hidden="true"
        >{#each s.preview.split(' ') as g (g)}<span>{g}</span>{/each}</span
      ></a
    >
  {/each}
</div>

<style>
  .meaning-card {
    gap: 8px;
  }
</style>

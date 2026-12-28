<script lang="ts">
  /**
   * Sticky row of section links. Plain links, so it works before (and
   * without) script; script only keeps the current one marked and in view.
   */
  import { page } from '$app/state';
  import { t, localeFromParam } from '#lib/i18n/messages';
  import EmojiImage from './EmojiImage.svelte';

  let {
    items,
    current = '',
  }: {
    items: { href: string; glyph: string; picture?: string; name: string; count?: number }[];
    /** Set when the links are pages; left out when they are sections here. */
    current?: string;
  } = $props();

  let seen = $state('');
  const active = $derived(current || seen || items[0]?.href);

  function follow(rail: HTMLElement) {
    const targets = current
      ? []
      : items.map((i) => ({ href: i.href, el: document.getElementById(i.href.slice(1)) }));
    let queued = 0;
    const centre = () => {
      const link = rail.querySelector<HTMLElement>('[aria-current]');
      if (link) rail.scrollLeft = link.offsetLeft - rail.clientWidth / 2 + link.offsetWidth / 2;
    };
    const check = () => {
      queued = 0;
      let now = items[0]?.href ?? '';
      for (const t of targets) if (t.el && t.el.getBoundingClientRect().top <= 150) now = t.href;
      if (now !== seen) {
        seen = now;
        requestAnimationFrame(centre);
      }
    };
    centre();
    if (!targets.length) return;
    const onScroll = () => (queued ||= requestAnimationFrame(check));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(queued);
    };
  }
</script>

<nav class="rail" aria-label={t(localeFromParam(page.params.lang), 'sections')} {@attach follow}>
  {#each items as item (item.href)}
    <a
      href={item.href}
      title={item.name}
      onclick={() => (seen = item.href)}
      aria-current={item.href === active ? (current ? 'page' : 'true') : undefined}
      >{#if item.picture}<EmojiImage hex={item.picture} emoji={item.glyph} size={32} />{:else}<span
          class="e"
          aria-hidden="true">{item.glyph}</span
        >{/if}<span class="rn">{item.name}</span>{#if item.count}<small class="rn"
          >{item.count}</small
        >{/if}</a
    >
  {/each}
</nav>

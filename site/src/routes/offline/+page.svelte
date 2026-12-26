<script lang="ts">
  import SeoHead from '$lib/components/SeoHead.svelte';
</script>

<SeoHead
  title="You're offline | emoj.ie"
  description="This page isn't cached yet."
  canonicalUrl="https://emoj.ie/offline/"
  noindex={true}
/>

<main id="main-content" class="page-main">
  <section class="offline-panel">
    <span class="offline-emoji" aria-hidden="true">📡</span>
    <h1>You're offline</h1>
    <p>
      This page isn't saved for offline use yet — but the home page and search still work. Pages
      you've visited before are saved automatically.
    </p>
    <a href="/" class="offline-home-link">Go to search</a>
  </section>
</main>

<style>
  .offline-panel {
    display: grid;
    gap: 0.75rem;
    justify-items: center;
    text-align: center;
    padding: 3rem 1rem;
  }

  .offline-emoji {
    font-size: 3rem;
  }

  .offline-home-link {
    padding: 0.6rem 1.4rem;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0.5rem;
    text-decoration: none;
    color: var(--text-body, #333);
    background: var(--bg-surface, #fff);
  }

  .offline-home-link:hover {
    background: var(--bg-hover, #f5f5f5);
  }
</style>

<script lang="ts">
  import SeoHead from '#lib/components/SeoHead.svelte';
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
    <a href="/" class="copy-btn">Go to search</a>
  </section>
</main>

<style>
  .offline-panel {
    display: grid;
    gap: 1rem;
    justify-items: center;
    padding: 2rem 0;
    text-align: center;
  }

  .offline-emoji {
    font: 6rem/1.15 var(--font-emoji);
  }

  p {
    max-width: 48ch;
  }

  a {
    text-decoration: none;
  }
</style>

<script lang="ts">
  /**
   * Site footer with copyright and the CC BY-SA 4.0 attribution that the
   * OpenMoji license requires on every page.
   */
  const year = new Date().getFullYear();
</script>

<footer>
  <div class="footer-links">
    <span class="footer-attribution">
      Emoji artwork:
      <a class="hit-target" href="https://openmoji.org" target="_blank" rel="noopener noreferrer"
        >OpenMoji</a
      >
      (<a
        class="hit-target"
        href="https://creativecommons.org/licenses/by-sa/4.0/"
        target="_blank"
        rel="noopener noreferrer">CC BY-SA 4.0</a
      >)
    </span>
    <a class="hit-target" href="/about/licensing/">Licensing &amp; attribution</a>
  </div>
  <p>&copy; {year} emoj.ie</p>
</footer>

<style>
  footer {
    padding: 1.75rem var(--gutter) 2.25rem;
    background: var(--bg-soft);
    color: var(--text-muted);
    font-size: 0.92rem;
    display: grid;
    gap: 0.4rem;
    justify-items: center;
    text-align: center;
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem 1.5rem;
  }

  a {
    color: var(--text-body);
    white-space: nowrap;
  }
</style>

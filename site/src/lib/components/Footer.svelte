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
  .footer-attribution a {
    white-space: nowrap;
  }
</style>

<script lang="ts">
  import { writeClipboard } from '#lib/utils/copy';
  import { track, currentLocale, type CopyFormat } from '#lib/analytics';

  let {
    label,
    value,
    copyValue,
    format,
  }: { label: string; value: string; copyValue?: string; format: CopyFormat } = $props();

  let copied = $state(false);
  let failed = $state(false);

  async function handleCopy() {
    // Central copy service: synchronous-start write, honest result —
    // "Copied!" must not show over an unchanged clipboard.
    const ok = await writeClipboard(copyValue ?? value);
    // These rows are copies too: same KPI, closed-set props, only on a
    // confirmed write (#26/#69).
    if (ok) track('copy', { format, source: 'detail', locale: currentLocale() });
    copied = ok;
    failed = !ok;
    setTimeout(() => {
      copied = false;
      failed = false;
    }, 1500);
  }
</script>

<div class="copy-row">
  <span class="copy-row-label">{label}</span>
  <code class="copy-row-value">{value}</code>
  <button
    type="button"
    class={['copy-row-btn hit-target', { copied }]}
    onclick={handleCopy}
    aria-label="Copy {label}"
  >
    {copied ? 'Copied!' : failed ? 'Blocked' : 'Copy'}
  </button>
</div>

<style>
  .copy-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 64px;
    border-bottom: 1px solid var(--line);
  }

  .copy-row-label {
    flex: 0 0 clamp(6.5rem, 26%, 11rem);
    color: var(--text-muted);
    font-size: 0.95rem;
    line-height: 1.25;
  }

  .copy-row-value {
    flex: 1;
    min-width: 0;
    color: var(--text-strong);
    font-size: 1rem;
    overflow-wrap: anywhere;
  }

  .copy-row-btn {
    flex: none;
    min-width: 5rem;
    height: 44px;
    padding: 0 1rem;
    border: 0;
    border-radius: 14px;
    background: var(--bg-soft);
    color: var(--text-strong);
    font: 700 0.95rem var(--font-body);
    cursor: pointer;
  }

  .copy-row-btn:hover {
    background: var(--bg-press);
  }

  .copy-row-btn.copied {
    background: var(--bg-success);
  }
</style>

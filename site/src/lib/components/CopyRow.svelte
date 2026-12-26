<script lang="ts">
  import { writeClipboard } from '$lib/utils/copy';
  import { track, currentLocale, type CopyFormat } from '$lib/analytics';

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
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border-subtle, #eee);
    border-radius: 0.5rem;
    background: var(--bg-surface, #fff);
  }

  .copy-row-label {
    flex: 0 0 7rem;
    font-size: 0.85rem;
    color: var(--text-muted, #888);
  }

  .copy-row-value {
    flex: 1;
    min-width: 0;
    font-family: var(--font-mono, monospace);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
    color: var(--text-body, #333);
  }

  .copy-row-btn {
    flex-shrink: 0;
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0.4rem;
    background: var(--bg-surface, #fff);
    font-family: inherit;
    font-size: 0.8rem;
    color: var(--text-body, #333);
    cursor: pointer;
    transition:
      transform 0.15s var(--spring-bounce),
      background-color 0.15s ease,
      border-color 0.15s ease;
  }

  .copy-row-btn:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .copy-row-btn.copied {
    background: var(--bg-success, #dcfce7);
    border-color: var(--color-success, #16a34a);
    color: var(--color-success, #16a34a);
    font-weight: 600;
  }

  @media (max-width: 480px) {
    .copy-row {
      flex-wrap: wrap;
    }

    .copy-row-label {
      flex-basis: 100%;
    }
  }
</style>

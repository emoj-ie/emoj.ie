<script lang="ts">
  import { formatCopyValue, COPY_MODES, type CopyMode } from '$lib/utils/copy-formats';
  import { getCopyMode, setCopyMode } from '$lib/state/copy-mode.svelte';
  import { copyEmoji } from '$lib/utils/copy';
  import { applySkinTone } from '$lib/utils/skin-tone-apply';
  import { getSkinTone } from '$lib/state/skin-tone.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam as lfp } from '$lib/i18n/messages';

  let {
    emoji,
    hex,
    annotation,
    displayLabel = annotation,
  }: {
    emoji: string;
    hex: string;
    /** Canonical EN annotation — feeds shortcode/format generation. */
    annotation: string;
    /** Locale-facing name for accessible labels (GA name on /ga/ pages). */
    displayLabel?: string;
  } = $props();

  const uiLocale = $derived(lfp(page.params.lang));

  let copyMode = $state<CopyMode>(getCopyMode());
  let copied = $state(false);
  let showModeSelector = $state(false);

  // Previews must show EXACTLY what copyEmoji will write, tone included —
  // the button displays the string it claims to copy.
  const tonedEmoji = $derived(applySkinTone(emoji, getSkinTone()));

  function getCopyValue(): string {
    return formatCopyValue(copyMode, { emoji: tonedEmoji, hexLower: hex, annotation });
  }

  async function handleCopy() {
    // Central copy service: synchronous clipboard write in the gesture,
    // recents update, toast + aria-live announcement (issue #17). The
    // "Copied!" badge must agree with the toast, so it waits for the result.
    copied = await copyEmoji({ emoji, hexLower: hex, annotation }, 'detail');
    if (copied) {
      setTimeout(() => {
        copied = false;
      }, 1500);
    }
  }

  function selectMode(mode: CopyMode) {
    copyMode = mode;
    setCopyMode(mode);
    showModeSelector = false;
  }

  function toggleModeSelector() {
    showModeSelector = !showModeSelector;
  }

  function modeLabel(mode: string): string {
    switch (mode) {
      case 'emoji':
        return 'Emoji';
      case 'unicode':
        return 'Unicode';
      case 'html':
        return 'HTML';
      case 'shortcode':
        return 'Shortcode';
      default:
        return mode;
    }
  }
</script>

<div class="copy-island">
  <div class="copy-main">
    <button
      type="button"
      class={['copy-btn', { copied }]}
      onclick={handleCopy}
      aria-label="{t(uiLocale, 'copy')}: {displayLabel}"
    >
      {#if copied}
        <span class="copy-feedback">Copied!</span>
      {:else}
        <span class="copy-value"><code>{getCopyValue()}</code></span>
        <!-- Same key as the aria-label's verb, so the visible text is
             contained in the accessible name (WCAG 2.5.3) in every locale. -->
        <span class="copy-hint">{t(uiLocale, 'copy')}</span>
      {/if}
    </button>

    <button
      type="button"
      class="mode-toggle"
      onclick={toggleModeSelector}
      aria-label="{modeLabel(copyMode)} — change copy format"
      aria-expanded={showModeSelector}
    >
      <span class="mode-current">{modeLabel(copyMode)}</span>
      <span class={['mode-arrow', { open: showModeSelector }]}></span>
    </button>
  </div>

  {#if showModeSelector}
    <div class="mode-selector" role="listbox" aria-label="Copy format">
      {#each COPY_MODES as mode (mode)}
        <button
          type="button"
          role="option"
          class={['mode-option', { active: copyMode === mode }]}
          aria-selected={copyMode === mode}
          onclick={() => selectMode(mode)}
        >
          <span class="mode-option-label">{modeLabel(mode)}</span>
          <code class="mode-option-preview"
            >{formatCopyValue(mode, { emoji: tonedEmoji, hexLower: hex, annotation })}</code
          >
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .copy-island {
    display: grid;
    gap: 0.25rem;
  }

  .copy-main {
    display: flex;
    gap: 0;
  }

  .copy-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    padding: 0.6rem 1rem;
    border: 1px solid var(--border-default, #ddd);
    border-right: none;
    border-radius: 0.5rem 0 0 0.5rem;
    background: var(--bg-surface, #fff);
    cursor: pointer;
    font-family: inherit;
    color: var(--text-body, #333);
    transition:
      transform 0.15s var(--spring-bounce),
      background-color 0.15s ease,
      border-color 0.15s ease;
  }

  .copy-btn:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .copy-btn.copied {
    background: var(--bg-success, #dcfce7);
    border-color: var(--color-success, #16a34a);
  }

  .copy-value code {
    font-family: var(--font-mono, monospace);
    font-size: 1rem;
    word-break: break-all;
  }

  .copy-hint {
    font-size: 0.75rem;
    color: var(--text-muted, #888);
  }

  .copy-feedback {
    font-weight: 600;
    color: var(--color-success, #16a34a);
    font-size: 0.95rem;
  }

  .mode-arrow::before {
    content: '\25BC';
    display: inline-block;
    font-size: 0.7em;
    transition: transform 0.15s ease;
  }

  .mode-arrow.open::before {
    transform: rotate(180deg);
  }

  .mode-toggle {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem 0.6rem;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--bg-surface, #fff);
    cursor: pointer;
    font-family: inherit;
    font-size: 0.8rem;
    color: var(--text-body, #333);
    white-space: nowrap;
  }

  .mode-toggle:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .mode-arrow {
    font-size: 0.6rem;
  }

  .mode-selector {
    display: grid;
    border: 1px solid var(--border-default, #ddd);
    border-radius: 0.5rem;
    overflow: hidden;
    background: var(--bg-surface, #fff);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  .mode-option {
    min-height: var(--touch-min, 56px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem;
    border: none;
    border-bottom: 1px solid var(--border-subtle, #eee);
    background: transparent;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.85rem;
    color: var(--text-body, #333);
    text-align: left;
  }

  .mode-option:last-child {
    border-bottom: none;
  }

  .mode-option:hover {
    background: var(--bg-hover, #f5f5f5);
  }

  .mode-option.active {
    background: var(--bg-accent-subtle, #eff6ff);
    font-weight: 600;
  }

  .mode-option-preview {
    font-family: var(--font-mono, monospace);
    font-size: 0.8rem;
    color: var(--text-muted, #888);
    text-align: right;
  }
</style>

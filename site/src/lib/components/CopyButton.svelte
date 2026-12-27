<script lang="ts">
  import { formatCopyValue, COPY_MODES, type CopyMode } from '#lib/utils/copy-formats';
  import { getCopyMode, setCopyMode } from '#lib/state/copy-mode.svelte';
  import { copyEmoji } from '#lib/utils/copy';
  import { applySkinTone } from '#lib/utils/skin-tone-apply';
  import { getSkinTone } from '#lib/state/skin-tone.svelte';
  import { page } from '$app/state';
  import { t, localeFromParam as lfp } from '#lib/i18n/messages';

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
    gap: 0.5rem;
  }

  .copy-main {
    display: flex;
    gap: 3px;
  }

  .copy-btn {
    flex: 1;
    flex-direction: row-reverse;
    gap: 0.7rem;
    border-radius: 18px 6px 6px 18px;
    font-size: 1.2rem;
  }

  .copy-btn.copied {
    background: var(--bg-success);
    color: var(--text-strong);
  }

  .copy-value code {
    font-size: 1.15rem;
    word-break: break-all;
  }

  .mode-toggle {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-height: var(--touch-min);
    padding: 0 1.1rem;
    border: 0;
    border-radius: 6px 18px 18px 6px;
    background: var(--btn);
    color: var(--btn-ink);
    font: 600 0.95rem var(--font-body);
    white-space: nowrap;
    cursor: pointer;
  }

  .mode-arrow {
    width: 8px;
    height: 8px;
    margin-top: -4px;
    border: solid currentColor;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  .mode-arrow.open {
    margin-top: 4px;
    transform: rotate(225deg);
  }

  .mode-selector {
    display: grid;
    padding: 0.4rem;
    border-radius: 20px;
    background: var(--field);
  }

  .mode-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    min-height: var(--touch-min);
    padding: 0 0.9rem;
    border: 0;
    border-radius: 14px;
    background: none;
    color: var(--text-strong);
    font: 600 1rem var(--font-body);
    text-align: left;
    cursor: pointer;
  }

  .mode-option:hover,
  .mode-option.active {
    background: var(--bg-press);
  }

  .mode-option-preview {
    font-size: 0.9rem;
    font-weight: 400;
    text-align: right;
    overflow-wrap: anywhere;
  }
</style>

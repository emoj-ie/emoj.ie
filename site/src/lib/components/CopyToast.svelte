<script lang="ts">
  import { getToastMessage, isToastVisible } from '$lib/state/toast.svelte';
</script>

<!-- Always-present polite live region: screen readers hear every copy. -->
<div class="copy-toast-region" aria-live="polite">
  {#if isToastVisible()}
    <div class="copy-toast">{getToastMessage()}</div>
  {/if}
</div>

<style>
  .copy-toast-region {
    position: fixed;
    bottom: 1.25rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2000;
    pointer-events: none;
  }

  .copy-toast {
    background: var(--text-strong);
    color: var(--bg-canvas);
    border: var(--border-chunky, 3px) solid var(--pop-mint, #3ec6a8);
    border-radius: var(--radius-chip, 14px);
    padding: 0.6rem 1.1rem;
    font-weight: 600;
    font-size: 1rem;
    box-shadow: var(--shadow-sm);
    animation: toast-in 240ms var(--spring-bounce, ease-out) backwards;
  }

  @keyframes toast-in {
    from {
      transform: translateY(8px) scale(0.95);
    }
    to {
      transform: translateY(0) scale(1);
    }
  }
</style>

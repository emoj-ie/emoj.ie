<script lang="ts">
  import { getToastMessage, isToastVisible } from '#lib/state/toast.svelte';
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
    bottom: max(1.5rem, env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    z-index: 2000;
    width: max-content;
    max-width: calc(100vw - 2rem);
    pointer-events: none;
  }

  .copy-toast {
    padding: 0.85rem 1.5rem;
    border-radius: 99px;
    background: var(--btn);
    color: var(--btn-ink);
    font-size: 1.1rem;
    font-weight: 700;
    box-shadow: var(--shadow-pop);
    animation: toast-in 240ms var(--spring-bounce) backwards;
  }

  @keyframes toast-in {
    from {
      transform: translateY(12px) scale(0.92);
    }
  }
</style>

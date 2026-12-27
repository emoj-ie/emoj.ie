<script lang="ts">
  import { getTheme, setTheme } from '#lib/state/theme.svelte';

  // One button, three stops. "System" follows the device setting.
  const NEXT = { light: 'dark', dark: 'system', system: 'light' } as const;
  const current = $derived(getTheme());
</script>

<button
  type="button"
  class="theme-btn hit-target"
  data-mode={current}
  aria-label="Theme: {current}. Switch to {NEXT[current]}"
  title="Theme: {current}"
  onclick={() => setTheme(NEXT[current])}
>
  <span class="icon"></span>
</button>

<style>
  .theme-btn {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: none;
    color: inherit;
    cursor: pointer;
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2.200v15.600a7.800 7.800 0 0 1 0-15.600Z'/%3E%3C/svg%3E");
  }

  .theme-btn[data-mode='light'] {
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='4'/%3E%3Cpath d='M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5'/%3E%3C/svg%3E");
  }

  .theme-btn[data-mode='dark'] {
    --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11Z'/%3E%3C/svg%3E");
  }

  .theme-btn:hover {
    background: var(--field);
  }
</style>

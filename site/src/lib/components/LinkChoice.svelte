<script lang="ts">
  /** On a phone: whether what is shared brings a link along. */
  import { t, type Locale } from '#lib/i18n/messages';
  import { shareLink } from '#lib/state/share-link.svelte';

  let { locale }: { locale: Locale } = $props();
</script>

<label><input type="checkbox" bind:checked={shareLink.on} />{t(locale, 'shareLink')}</label>

<style>
  label {
    display: none;
  }
  @media (hover: none) and (pointer: coarse) {
    label {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 48px;
      padding: 4px var(--g);
      font-weight: 600;
    }
  }
  input {
    flex: none;
    width: 22px;
    height: 22px;
    accent-color: var(--fg);
  }
</style>

<script lang="ts">
  import { page } from '$app/state';
  import { writeClipboard } from '#lib/utils/copy';
  import { track, currentLocale, type CopyFormat } from '#lib/analytics';
  import { t, localeFromParam } from '#lib/i18n/messages';

  let {
    label,
    value,
    format,
    span = 1,
  }: { label: string; value: string; format: CopyFormat; span?: number } = $props();

  let copied = $state(false);

  async function handleCopy() {
    // Synchronous-start write, honest result: no "Copied" over an unchanged
    // clipboard, and the KPI only counts confirmed copies (#26/#69).
    copied = await writeClipboard(value);
    if (!copied) return;
    track('copy', { format, source: 'detail', locale: currentLocale() });
    setTimeout(() => (copied = false), 1500);
  }
</script>

<button class="blk cd" style="grid-column:span {span}" onclick={handleCopy}
  ><small>{label}</small><code>{value}</code><span aria-live="polite"
    >{t(localeFromParam(page.params.lang), copied ? 'copied' : 'copy')}</span
  ></button
>

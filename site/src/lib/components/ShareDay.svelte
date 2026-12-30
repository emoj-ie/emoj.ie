<script lang="ts">
  /** Sends today's emoji, why it is today's, and where to see tomorrow's. */
  import Icon from './Icon.svelte';
  import { shareText } from '#lib/utils/share';

  let { emoji, reason }: { emoji: string; reason: string } = $props();
</script>

<button
  class="share"
  aria-label="Share today’s emoji"
  onclick={() =>
    shareText(`Today’s emoji is ${emoji}\n${reason}`, 'https://emoj.ie/emoji-of-the-day/')}
  ><Icon name="share" /></button
>

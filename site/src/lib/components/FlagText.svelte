<script lang="ts">
  /** Text as typed, but with country flags drawn: Windows has none of its own. */
  import EmojiImage from './EmojiImage.svelte';

  let { text }: { text: string } = $props();

  const parts = $derived(text.split(/([\u{1F1E6}-\u{1F1FF}]{2})/u).filter(Boolean));
  const isFlag = (part: string) => /^[\u{1F1E6}-\u{1F1FF}]/u.test(part);
  const hexOf = (part: string) => [...part].map((c) => c.codePointAt(0)!.toString(16)).join('-');
</script>

{#each parts as part, i (i)}{#if isFlag(part)}<EmojiImage
      hex={hexOf(part)}
      emoji={part}
      size={26}
    />{:else}{part}{/if}{/each}

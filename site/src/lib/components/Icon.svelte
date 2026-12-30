<script lang="ts" module>
  const SHAPES = {
    face: 'M17 0a17 17 0 1 0 0 34 17 17 0 0 0 0-34ZM11.500 8.500a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400Zm11 0a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400ZM7.500 18.500h19a9.500 9.500 0 0 1-19 0Z',
    // Three dots joined up. Every part is drawn the same way round, so where
    // they overlap stays filled.
    share:
      'M18 1.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600ZM6 8.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600ZM18 15.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600ZM6.600 13.040l12-7-1.200-2.080-12 7ZM5.400 13.040l12 7 1.200-2.080-12-7Z',
    half: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2.500v15a7.500 7.500 0 0 1 0-15Z',
  };
  const LINES = {
    search: 'M10 3.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15 15l6 6',
    menu: 'M2 5h20M2 12h20M2 19h13',
    close: 'M4 4l16 16M20 4 4 20',
    plus: 'M12 4v16M4 12h16',
    arrow: 'M3 12h17M13 5l7 7-7 7',
    undo: 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',
    save: 'M12 3v12M6 10l6 6 6-6M4 21h16',
    heart: 'M12 20.500 3.500 12A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 8.500 6Z',
  };
  export type IconName = keyof typeof SHAPES | keyof typeof LINES;
</script>

<script lang="ts">
  let { name }: { name: IconName } = $props();
</script>

{#if name in SHAPES}
  <svg viewBox={name === 'face' ? '0 0 34 34' : '0 0 24 24'} fill="currentColor" aria-hidden="true"
    ><path
      fill-rule={name === 'share' ? 'nonzero' : 'evenodd'}
      d={SHAPES[name as keyof typeof SHAPES]}
    /></svg
  >
{:else}
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3"
    class="i-{name}"
    aria-hidden="true"><path d={LINES[name as keyof typeof LINES]} /></svg
  >
{/if}

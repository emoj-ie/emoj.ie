/** Pictures are pasted and saved as PNG: few apps accept an SVG. */
const SIZE = 512;

async function toPng(src: string): Promise<Blob> {
  const img = new Image(SIZE, SIZE);
  img.src = src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas.getContext('2d')!.drawImage(img, 0, 0, SIZE, SIZE);
  // Not toBlob: it waits up to a second for the browser to be idle first.
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1]);
  return new Blob([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], { type: 'image/png' });
}

/**
 * Safari only allows this while the tap is being handled, so the clipboard is
 * given the promise of a picture rather than waiting for the picture.
 */
export async function copyPicture(src: string): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(src) })]);
    return true;
  } catch {
    return false;
  }
}

/** Saves the picture as a PNG with a clear background. */
export async function savePng(src: string, name: string): Promise<boolean> {
  try {
    const url = URL.createObjectURL(await toPng(src));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name}.png`;
    link.click();
    // Not at once: the browser may still be reading it.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return true;
  } catch {
    return false;
  }
}

/**
 * Copy toast state (issue #17): one global toast, announced politely.
 * The layout renders <CopyToast/> which binds to this.
 */

let message = $state('');
let visible = $state(false);
let hideTimer: ReturnType<typeof setTimeout> | null = null;

export function getToastMessage(): string {
  return message;
}

export function isToastVisible(): boolean {
  return visible;
}

export function showToast(text: string): void {
  message = text;
  visible = true;
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    visible = false;
  }, 2200);
}

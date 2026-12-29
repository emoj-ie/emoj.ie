/** Whether a shared message brings a link to its page. On until turned off. */
const STORAGE_KEY = 'shareLink';

let on = $state(true);

/** Called once the page is running, so it starts as it was built. */
export function loadShareLink(): void {
  try {
    on = localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    // Storage is blocked: the link stays on.
  }
}

export const shareLink = {
  get on() {
    return on;
  },
  set on(value: boolean) {
    on = value;
    try {
      if (value) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, 'off');
    } catch {
      // Holds for this visit only.
    }
  },
};

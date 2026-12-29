/** emoj.ie on the home screen: offering it, and keeping it useful offline. */
import { currentLocale, track } from '../analytics';

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

let offer = $state.raw<InstallPrompt>();

const media = (query: string) => window.matchMedia(query).matches;

/** Opened from the home screen, not in a browser tab. */
const installed = () =>
  media('(display-mode: standalone)') ||
  (navigator as { standalone?: boolean }).standalone === true;

/** 'ask': the browser can do it now. 'ios' and 'menu': the visitor has to. */
export function howToInstall(): 'ask' | 'ios' | 'menu' | '' {
  if (installed()) return '';
  if (offer) return 'ask';
  if (!media('(hover: none) and (pointer: coarse)')) return '';
  // An iPad says it is a Mac, but no Mac has a touch screen.
  return /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'ios' : 'menu';
}

export async function askToInstall(): Promise<void> {
  const asked = offer;
  // The browser takes each offer once.
  offer = undefined;
  await asked?.prompt();
}

/** The worker fetches only what it has not got, so this is cheap to repeat. */
async function saveForOffline(): Promise<void> {
  const { active } = await navigator.serviceWorker.ready;
  active?.postMessage({ save: currentLocale() });
}

/** Called once, when the page is running. */
export function watchInstall(): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  window.addEventListener(
    'beforeinstallprompt',
    (event) => {
      // Offered in the menu, not by a banner over the page.
      event.preventDefault();
      offer = event as InstallPrompt;
    },
    { signal }
  );
  window.addEventListener(
    'appinstalled',
    () => {
      offer = undefined;
      track('install', {});
      if ('serviceWorker' in navigator) saveForOffline();
    },
    { signal }
  );
  if (installed() && 'serviceWorker' in navigator) {
    saveForOffline();
    // A new version of the site starts with nothing saved.
    navigator.serviceWorker.addEventListener('controllerchange', saveForOffline, { signal });
  }
  return () => stop.abort();
}

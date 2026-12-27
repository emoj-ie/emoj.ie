/**
 * The codes chat apps really accept (😂 is :joy:, not its name with dashes).
 * Fetched only for visitors who choose that format, and before they tap:
 * Safari allows no waiting between a tap and the copy.
 */
let codes: Record<string, string> = {};
let loading: Promise<void> | undefined;

export function loadShortcodes(): Promise<void> {
  loading ??= fetch('/shortcodes.json')
    .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
    .then((loaded) => void (codes = loaded))
    .catch(() => {
      // Offline, perhaps: try again next time it is asked for.
      loading = undefined;
    });
  return loading;
}

/** Skin tones have no code of their own; they use the plain emoji's. */
export const shortcodeFor = (hexLower: string): string =>
  codes[hexLower] ?? codes[hexLower.replace(/-1f3f[b-f]/g, '')] ?? '';

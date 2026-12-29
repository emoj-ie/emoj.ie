/**
 * Plausible wrapper (issue #26). The canonical event set lives here and
 * nowhere else — call sites never touch window.plausible directly.
 *
 * Privacy rules (non-negotiable): no query text, no free-text user input,
 * no PII in any prop. Every prop value below is a closed enum, a slug from
 * our own dataset, or a count bucket.
 *
 * Performance rule: track() must never delay the copy path — call sites
 * fire it after the clipboard write has been issued, never before.
 */

export type CopySource = 'grid' | 'search' | 'detail' | 'builder' | 'recents' | 'discovery';
export type CopyFormat = 'emoji' | 'unicode' | 'html' | 'shortcode' | 'picture' | 'text';
export type Locale = 'en' | 'ga';
export type CountBucket = '1' | '2-5' | '6-20' | '21-50';

export type AnalyticsEvent =
  | { name: 'copy'; props: { format: CopyFormat; source: CopySource; locale: Locale } }
  | { name: 'share'; props: { locale: Locale } }
  | { name: 'search'; props: { locale: Locale } }
  | { name: 'favorite'; props: { locale: Locale } }
  | { name: 'surprise'; props: { locale: Locale } }
  | { name: 'collection-view'; props: { slug: string } }
  | { name: 'builder-copy'; props: { count: CountBucket } }
  | { name: 'install'; props: Record<string, never> };

type PlausibleFn = (name: string, options?: { props: Record<string, string> }) => void;

/** Locale from the URL — static site, so the path is the source of truth. */
export function currentLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  return window.location.pathname === '/ga' || window.location.pathname.startsWith('/ga/')
    ? 'ga'
    : 'en';
}

export function bucketCount(n: number): CountBucket {
  if (n <= 1) return '1';
  if (n <= 5) return '2-5';
  if (n <= 20) return '6-20';
  return '21-50';
}

/**
 * Fire-and-forget. No-ops when window.plausible is absent (adblock,
 * offline, dev, tests without the stub) — call sites never check.
 */
export function track<E extends AnalyticsEvent>(name: E['name'], props: E['props']): void {
  if (typeof window === 'undefined') return;
  const plausible = (window as { plausible?: PlausibleFn }).plausible;
  if (typeof plausible !== 'function') return;
  try {
    plausible(name, { props: props as Record<string, string> });
  } catch {
    // Analytics must never break the app.
  }
}

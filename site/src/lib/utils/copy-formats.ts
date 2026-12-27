import { normalizeHex } from '../data/slug';

export const COPY_MODES = ['emoji', 'unicode', 'html', 'shortcode'] as const;
export type CopyMode = (typeof COPY_MODES)[number];

interface CopyEntry {
  emoji?: string;
  hexLower?: string;
  hexcode?: string;
  annotation?: string;
  /** Without colons, as in "joy". */
  shortcode?: string;
}

export function formatCopyValue(mode: string, entry: CopyEntry): string {
  const safeMode = (COPY_MODES as readonly string[]).includes(mode) ? mode : 'emoji';
  const hexLower = normalizeHex(entry.hexLower || entry.hexcode || '');

  if (safeMode === 'unicode') {
    return formatCodepoints(hexLower);
  }

  // No app would know an invented code, so without a real one the emoji
  // itself is the useful thing to copy.
  if (safeMode === 'shortcode' && entry.shortcode) {
    return wrapShortcode(entry.shortcode);
  }

  if (safeMode === 'html') {
    const parts = hexLower.split('-').filter(Boolean);
    return parts.map((part) => `&#x${part.toUpperCase()};`).join('');
  }

  return entry.emoji || '';
}

export function humanize(value = ''): string {
  return String(value).replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}

/** "1f600-200d" → "U+1F600 U+200D" (every codepoint, FE0F/ZWJ included). */
export function formatCodepoints(hex = ''): string {
  return normalizeHex(hex)
    .split('-')
    .filter(Boolean)
    .map((part) => `U+${part.toUpperCase()}`)
    .join(' ');
}

/** Wrap a platform shortcode value for display/copy: "grinning" → ":grinning:". */
export function wrapShortcode(code = ''): string {
  return code ? `:${code}:` : '';
}

/**
 * Headline size for a name of any length: as big as its longest word allows
 * on a 320px phone (`beside` leaves room for art), and smaller again for long names. Never a hyphen.
 */
export function titleSize(title: string, beside = false): string {
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  const byWord = (beside ? 24.5 : 27.5) / longest;
  const byLength = title.length > 40 ? 1.75 : title.length > 22 ? 2.25 : 3.25;
  return `--h:${Math.max(1.5, Math.min(byWord, byLength)).toFixed(2)}rem`;
}

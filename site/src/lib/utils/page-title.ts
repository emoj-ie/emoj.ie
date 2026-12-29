/**
 * Detail-page <title>, kept ≤ 60 characters by truncating the annotation
 * gracefully (whole words, ellipsis) rather than letting long names blow the
 * budget. `png` is whether the page has a picture to save as PNG.
 */
export function detailPageTitle(
  annotation: string,
  emojiChar = '',
  disambiguator = '',
  png = true
): string {
  const suffix = ` emoji — copy, meaning, ${png ? 'PNG' : 'codes'} | emoj.ie`;
  const budget = 60 - suffix.length;
  let name = annotation;
  if (name.length > budget) {
    const cut = name.slice(0, budget - 1);
    const lastSpace = cut.lastIndexOf(' ');
    name = `${(lastSpace > 10 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  }
  // The emoji character makes every title unique (issue #23: truncation
  // collides long annotation families) and shows the glyph in the SERP.
  // It is excluded from the length budget — search engines measure pixels
  // and render emoji tiny; the CI title check strips it the same way.
  const char = emojiChar ? ` ${emojiChar}` : '';
  const disambig = disambiguator ? ` (${disambiguator})` : '';
  return `${name}${disambig}${char}${suffix}`;
}

/** GA page title, same 60-char budget discipline as EN. */
export function detailPageTitleGa(
  annotation: string,
  emojiChar = '',
  disambiguator = '',
  png = true
): string {
  const suffix = ` emoji — cóipeáil, brí, ${png ? 'PNG' : 'cóid'} | emoj.ie`;
  const budget = 60 - suffix.length;
  let name = annotation;
  if (name.length > budget) {
    const cut = name.slice(0, budget - 1);
    const lastSpace = cut.lastIndexOf(' ');
    name = `${(lastSpace > 10 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  }
  const char = emojiChar ? ` ${emojiChar}` : '';
  const disambig = disambiguator ? ` (${disambiguator})` : '';
  return `${name}${disambig}${char}${suffix}`;
}

/** The flag of Castile and León, whose "ó" OpenMoji's file has lost. */
const LEON = '1F3F4-E0065-E0073-E0063-E006C-E007F';

/** One OpenMoji entry with its known misspelling put right. Any other
 *  unreadable character is left alone, for validate.mjs to report. */
export function spelled(entry) {
  if (entry.hexcode !== LEON) return entry;
  const fixed = { ...entry };
  for (const field of ['annotation', 'tags', 'openmoji_tags']) {
    if (typeof entry[field] === 'string')
      fixed[field] = entry[field].replaceAll('le\uFFFDn', 'león');
  }
  return fixed;
}

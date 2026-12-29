/** Finds the ready-made messages a search is asking for. */
export interface FoundMessages {
  slug: string;
  title: string;
  /** Searches that ask for them, split by "|". */
  asked: string;
  /** The first few, to copy straight from the results. */
  items: string[];
}

/** "Valentine’s Day!" and "valentines day" ask for the same thing. */
export const asWords = (query: string) =>
  query
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’!?.,]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

/** A word has to match whole; a phrase can still be on its way. */
export function messagesFor(query: string, all: FoundMessages[]): FoundMessages | undefined {
  const words = asWords(query);
  if (!words) return undefined;
  const keys = (m: FoundMessages) => m.asked.split('|');
  return (
    all.find((m) => keys(m).includes(words)) ??
    (words.includes(' ') ? all.find((m) => keys(m).some((k) => k.startsWith(words))) : undefined)
  );
}

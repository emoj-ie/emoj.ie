import { currentLocale, track } from '../analytics';
import { copyText } from './copy';

/** A message with its link on a line of its own, where apps make it a preview. */
export const withLink = (text: string, link: string) => (link ? `${text}\n\n${link}` : text);

/**
 * Open the phone's own share menu. The link goes in the text, because some
 * apps keep only the link when they are given both. Copies where there is no
 * share menu, or it would not open.
 */
export async function shareText(text: string, link = ''): Promise<void> {
  const message = withLink(text, link);
  if (!navigator.share) return void copyText(message, 'grid');
  try {
    await navigator.share({ text: message });
    track('share', { locale: currentLocale() });
  } catch (err) {
    // Closing the menu without choosing is not a failure.
    if ((err as Error).name !== 'AbortError') await copyText(message, 'grid');
  }
}

import { emojiDays } from '#lib/discovery/days';
import { json } from '@sveltejs/kit';

export const prerender = true;

/** The emoji of the day for every date, and the reason for each. */
export const GET = () => json(emojiDays());

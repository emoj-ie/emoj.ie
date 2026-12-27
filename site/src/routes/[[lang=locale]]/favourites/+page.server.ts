import { localeFromParam } from '#lib/i18n/messages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => [{ lang: undefined }, { lang: 'ga' as const }];

export const load: PageServerLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  return {
    locale,
    altPath: locale === 'ga' ? '/favourites/' : '/ga/favourites/',
    bodyClass: 'page-favourites',
  };
};

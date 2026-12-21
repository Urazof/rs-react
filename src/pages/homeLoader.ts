// Loader of the home route: reads page and search from the URL and loads the list.
import { redirect, type LoaderFunctionArgs } from 'react-router';
import { fetchCharacters, type CharactersPage } from '../api/characters.ts';

export function homeLoader({ request }: LoaderFunctionArgs): Promise<CharactersPage> {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page'));

  // No valid page in the URL: go to the same address with page=1, keeping other parameters.
  if (!Number.isInteger(page) || page < 1) {
    url.searchParams.set('page', '1');
    throw redirect(`${url.pathname}${url.search}`);
  }

  const search = url.searchParams.get('search') ?? '';
  return fetchCharacters(page, search, request.signal);
}

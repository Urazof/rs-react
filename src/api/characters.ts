// Adapter for the Rick and Morty API: builds the request, maps the response, treats HTTP 404 as "no results".
const API_URL = 'https://rickandmortyapi.com/api/character';

export type Character = {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
};

export type CharactersPage = {
  characters: Character[];
  pages: number;
};

type CharactersResponse = {
  info: { count: number; pages: number };
  results: Character[];
};

export async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersPage> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`${API_URL}?${params}`, { signal });

  // The API answers 404 when nothing matches the query: that is an empty result, not a failure.
  if (response.status === 404) {
    return { characters: [], pages: 0 };
  }
  if (!response.ok) {
    throw new Error(`Characters request failed with status ${response.status}`);
  }

  const data: CharactersResponse = await response.json();
  return { characters: data.results, pages: data.info.pages };
}

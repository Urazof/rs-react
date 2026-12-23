// Adapter for the Rick and Morty API: builds requests, maps responses.
// A list request treats HTTP 404 as "no results"; a single character request treats it as an error.
const API_URL = 'https://rickandmortyapi.com/api/character';

export type Character = {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
};

export type CharacterDetails = Character & {
  gender: string;
  origin: { name: string };
  location: { name: string };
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

export async function fetchCharacter(id: number, signal: AbortSignal): Promise<CharacterDetails> {
  const response = await fetch(`${API_URL}/${id}`, { signal });

  // Unlike the list, a missing character is an error: the details route shows its errorElement.
  if (response.status === 404) {
    throw new Error('Character not found');
  }
  if (!response.ok) {
    throw new Error(`Character request failed with status ${response.status}`);
  }

  const data: CharacterDetails = await response.json();
  return data;
}

// Loader of the details route: reads the character id from the path and loads that character.
import type { LoaderFunctionArgs } from 'react-router';
import { fetchCharacter, type CharacterDetails } from '../api/characters.ts';

export function detailsLoader({ params, request }: LoaderFunctionArgs): Promise<CharacterDetails> {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid character id');
  }

  return fetchCharacter(id, request.signal);
}

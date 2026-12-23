// Tests for the details loader: id validation and loading one character by id.
import { describe, expect, it } from 'vitest';
import { jsonResponse, makeCharacter, makeLoaderArgs, stubFetch } from '../test/fixtures.ts';
import { detailsLoader } from './detailsLoader.ts';

function loaderArgs(id: string) {
  return makeLoaderArgs(`http://localhost/details/${id}`, { id }, '/details/:id');
}

describe('detailsLoader', () => {
  it.each(['abc', '0', '-3', '1.5'])('rejects the invalid id "%s"', (id) => {
    expect(() => detailsLoader(loaderArgs(id))).toThrow('Invalid character id');
  });

  it('loads the character with the id from the path', async () => {
    const fetchMock = stubFetch(() => jsonResponse(makeCharacter(5, 'Morty')));

    const character = await detailsLoader(loaderArgs('5'));

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character/5',
    );
    expect(character.name).toBe('Morty');
  });

  it('fails when the character does not exist', async () => {
    stubFetch(() => jsonResponse({ error: 'Character not found' }, 404));

    await expect(detailsLoader(loaderArgs('999'))).rejects.toThrow('Character not found');
  });
});

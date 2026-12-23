// Tests for the API adapter: request URL, 404 handling and error statuses. The network is replaced by a fetch stub.
import { describe, expect, it } from 'vitest';
import { jsonResponse, listBody, makeCharacter, stubFetch } from '../test/fixtures.ts';
import { fetchCharacter, fetchCharacters } from './characters.ts';

const signal = new AbortController().signal;

describe('fetchCharacters', () => {
  it('requests the page and maps the response', async () => {
    const fetchMock = stubFetch(() => jsonResponse(listBody([makeCharacter(1, 'Rick')], 3)));

    const result = await fetchCharacters(2, '', signal);

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character?page=2',
    );
    expect(result.pages).toBe(3);
    expect(result.characters.map((character) => character.name)).toEqual(['Rick']);
  });

  it('adds the name parameter only for a non-empty search', async () => {
    const fetchMock = stubFetch(() => jsonResponse(listBody([])));

    await fetchCharacters(1, 'rick sanchez', signal);

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character?page=1&name=rick+sanchez',
    );
  });

  it('passes the abort signal to fetch', async () => {
    const fetchMock = stubFetch(() => jsonResponse(listBody([])));

    await fetchCharacters(1, '', signal);

    expect(fetchMock.mock.calls[0]?.[1]).toEqual({ signal });
  });

  it('turns HTTP 404 into an empty result', async () => {
    stubFetch(() => jsonResponse({ error: 'There is nothing here' }, 404));

    await expect(fetchCharacters(1, 'zzzz', signal)).resolves.toEqual({ characters: [], pages: 0 });
  });

  it('throws on other failed statuses', async () => {
    stubFetch(() => jsonResponse({}, 500));

    await expect(fetchCharacters(1, '', signal)).rejects.toThrow('status 500');
  });
});

describe('fetchCharacter', () => {
  it('requests the character by id and returns it', async () => {
    const fetchMock = stubFetch(() => jsonResponse(makeCharacter(5, 'Morty')));

    const character = await fetchCharacter(5, signal);

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character/5',
    );
    expect(character.name).toBe('Morty');
  });

  it('turns HTTP 404 into an error', async () => {
    stubFetch(() => jsonResponse({ error: 'Character not found' }, 404));

    await expect(fetchCharacter(999, signal)).rejects.toThrow('Character not found');
  });

  it('throws on other failed statuses', async () => {
    stubFetch(() => jsonResponse({}, 503));

    await expect(fetchCharacter(5, signal)).rejects.toThrow('status 503');
  });
});

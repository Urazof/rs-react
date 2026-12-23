// Tests for the list loader: redirect to page=1 when the page is missing or invalid, otherwise load by page and search.
import { describe, expect, it } from 'vitest';
import {
  jsonResponse,
  listBody,
  makeCharacter,
  makeLoaderArgs,
  stubFetch,
} from '../test/fixtures.ts';
import { homeLoader } from './homeLoader.ts';

// The loader throws a redirect Response instead of returning data.
function thrownBy(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('homeLoader', () => {
  it.each([
    ['http://localhost/', '/?page=1'],
    ['http://localhost/?search=rick', '/?search=rick&page=1'],
    ['http://localhost/details/5', '/details/5?page=1'],
    ['http://localhost/?page=abc&search=rick', '/?page=1&search=rick'],
    ['http://localhost/?page=0', '/?page=1'],
    ['http://localhost/?page=1.5', '/?page=1'],
  ])('redirects %s to %s', (url, location) => {
    const thrown = thrownBy(() => homeLoader(makeLoaderArgs(url)));

    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).headers.get('Location')).toBe(location);
  });

  it('loads the page and search taken from the URL', async () => {
    const fetchMock = stubFetch(() => jsonResponse(listBody([makeCharacter(1, 'Rick')], 4)));

    const result = await homeLoader(makeLoaderArgs('http://localhost/?page=2&search=rick'));

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
    );
    expect(result.pages).toBe(4);
  });

  it('returns an empty list when the API has no results', async () => {
    stubFetch(() => jsonResponse({ error: 'There is nothing here' }, 404));

    await expect(
      homeLoader(makeLoaderArgs('http://localhost/?page=1&search=zzzz')),
    ).resolves.toEqual({
      characters: [],
      pages: 0,
    });
  });
});

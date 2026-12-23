// Shared test data and fetch helpers for unit tests.
import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { vi } from 'vitest';
import type { CharacterDetails } from '../api/characters.ts';

export function makeCharacter(id: number, name: string): CharacterDetails {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    image: `https://example.test/${id}.jpeg`,
    gender: 'Male',
    origin: { name: 'Earth' },
    location: { name: 'Citadel' },
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export function listBody(characters: CharacterDetails[], pages = 1) {
  return { info: { count: characters.length, pages }, results: characters };
}

// Replaces the global fetch for one test; call vi.unstubAllGlobals() afterwards (see vitest.setup.ts).
export function stubFetch(handler: (url: string) => Response) {
  const fetchMock = vi.fn((input: string | URL | Request, _init?: RequestInit) =>
    Promise.resolve(handler(String(input))),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

// Arguments the router passes to a loader: the request, its URL, the route pattern and the path params.
export function makeLoaderArgs(
  url: string,
  params: LoaderFunctionArgs['params'] = {},
  pattern = '/',
): LoaderFunctionArgs {
  return {
    request: new Request(url),
    url: new URL(url),
    pattern,
    params,
    context: new RouterContextProvider(),
  };
}

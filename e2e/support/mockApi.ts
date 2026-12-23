// Replaces the Rick and Morty API with fixed data for every request the page makes, so specs are fast and stable.
import type { Page, Route } from '@playwright/test';

type FakeCharacter = {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
};

const PAGE_SIZE = 2;
const NAMES = [
  'Rick Sanchez',
  'Morty Smith',
  'Summer Smith',
  'Beth Smith',
  'Jerry Smith',
  'Rick Prime',
];

const characters: FakeCharacter[] = NAMES.map((name, index) => ({
  id: index + 1,
  name,
  status: 'Alive',
  species: 'Human',
  gender: 'Unknown',
  image: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
}));

function json(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

function handle(route: Route) {
  const url = new URL(route.request().url());
  const id = Number(url.pathname.split('/character/')[1]);

  if (id > 0) {
    const found = characters.find((character) => character.id === id);
    return found ? json(route, found) : json(route, { error: 'Character not found' }, 404);
  }

  const search = (url.searchParams.get('name') ?? '').toLowerCase();
  const page = Number(url.searchParams.get('page') ?? '1');
  const matching = characters.filter((character) => character.name.toLowerCase().includes(search));
  const pages = Math.ceil(matching.length / PAGE_SIZE);
  const results = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // The real API answers 404 both for a search without results and for a page beyond the last one.
  if (results.length === 0) {
    return json(route, { error: 'There is nothing here' }, 404);
  }
  return json(route, { info: { count: matching.length, pages }, results });
}

export async function mockApi(page: Page) {
  await page.route('https://rickandmortyapi.com/api/character**', handle);
}

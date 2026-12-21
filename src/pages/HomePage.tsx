// Home page: search form, character list (or a "nothing found" message) and pagination.
import { useLoaderData } from 'react-router';
import { Pagination } from '../components/Pagination.tsx';
import { SearchForm } from '../components/SearchForm.tsx';
import type { homeLoader } from './homeLoader.ts';

export function HomePage() {
  const { characters, pages } = useLoaderData<Awaited<ReturnType<typeof homeLoader>>>();

  return (
    <>
      <h1>Home</h1>
      <SearchForm />
      {characters.length === 0 ? (
        <p>No characters found.</p>
      ) : (
        <>
          <ul>
            {characters.map((character) => (
              <li key={character.id}>{character.name}</li>
            ))}
          </ul>
          <Pagination pages={pages} />
        </>
      )}
    </>
  );
}

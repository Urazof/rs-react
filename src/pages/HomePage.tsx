// Home page: character names from the route loader.
import { useLoaderData } from 'react-router';
import type { homeLoader } from './homeLoader.ts';

export function HomePage() {
  const { characters } = useLoaderData<Awaited<ReturnType<typeof homeLoader>>>();

  return (
    <>
      <h1>Home</h1>
      <ul>
        {characters.map((character) => (
          <li key={character.id}>{character.name}</li>
        ))}
      </ul>
    </>
  );
}

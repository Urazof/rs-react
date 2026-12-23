// List of characters; each item links to its details and keeps the current page and search.
import { Link, useLocation } from 'react-router';
import type { Character } from '../api/characters.ts';

type CharacterListProps = {
  characters: Character[];
};

export function CharacterList({ characters }: CharacterListProps) {
  const { search } = useLocation();

  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <Link to={{ pathname: `/details/${character.id}`, search }}>{character.name}</Link>
        </li>
      ))}
    </ul>
  );
}

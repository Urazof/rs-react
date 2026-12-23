// Details card of one character, shown in the Outlet next to the list; the close link keeps page and search.
import { Link, useLoaderData, useLocation } from 'react-router';
import type { detailsLoader } from './detailsLoader.ts';

export function DetailsPage() {
  const character = useLoaderData<Awaited<ReturnType<typeof detailsLoader>>>();
  const { search } = useLocation();

  return (
    <article aria-label="Character details">
      <Link to={{ pathname: '/', search }}>Close</Link>
      <h2>{character.name}</h2>
      <img src={character.image} alt={character.name} width={200} height={200} />
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
      </dl>
    </article>
  );
}

// Home page: search form, list (or a "nothing found" message), pagination and the details Outlet beside the list.
import { Outlet, useLoaderData, useNavigation } from 'react-router';
import { CharacterList } from '../components/CharacterList.tsx';
import { NoResults } from '../components/NoResults.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { SearchForm } from '../components/SearchForm.tsx';
import type { homeLoader } from './homeLoader.ts';

export function HomePage() {
  const { characters, pages } = useLoaderData<Awaited<ReturnType<typeof homeLoader>>>();
  const navigation = useNavigation();

  // The card component is not rendered while its loader runs, so the list shows the indicator in its place.
  const isLoadingDetails =
    navigation.state === 'loading' && navigation.location.pathname.startsWith('/details/');

  return (
    <>
      <h1>Home</h1>
      <SearchForm />
      <div className="catalog">
        <section className="catalog__list">
          {characters.length === 0 ? (
            <NoResults />
          ) : (
            <>
              <CharacterList characters={characters} />
              <Pagination pages={pages} />
            </>
          )}
        </section>
        <section className="catalog__details">
          {isLoadingDetails ? <output>Loading details...</output> : <Outlet />}
        </section>
      </div>
    </>
  );
}

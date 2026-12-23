// Message for an empty result; beyond page 1 it also offers a way back to the first page.
import { Link, useSearchParams } from 'react-router';

export function NoResults() {
  const [searchParams] = useSearchParams();
  const firstPage = new URLSearchParams(searchParams);
  firstPage.set('page', '1');

  return (
    <>
      <p>No characters found.</p>
      {Number(searchParams.get('page')) > 1 && (
        <Link to={`?${firstPage}`}>Back to the first page</Link>
      )}
    </>
  );
}

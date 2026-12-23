// errorElement of the details route: replaces only the card, the list stays on screen.
import { Link, useLocation, useRouteError } from 'react-router';

export function DetailsError() {
  const error = useRouteError();
  const { search } = useLocation();
  const message = error instanceof Error ? error.message : 'Something went wrong';

  return (
    <section role="alert">
      <Link to={{ pathname: '/', search }}>Close</Link>
      <p>{message}</p>
    </section>
  );
}

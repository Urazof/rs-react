// 404 page for unknown addresses: a clear message and a router Link back into the app.
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <>
      <h1>404</h1>
      <p>Page not found. The address does not exist in this app.</p>
      <Link to="/">Back to the character list</Link>
    </>
  );
}

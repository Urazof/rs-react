// Shared app frame: header with navigation links and an <Outlet /> for the current page.
import { Link, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header>
        <nav>
          <Link to="/">Home</Link> <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

// Shared app frame: header with navigation links (the current page is marked) and an <Outlet /> for the current page.
import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header className="app-header">
        <nav className="app-nav">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}

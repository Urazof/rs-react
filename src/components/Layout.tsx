import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useAppDispatch } from '../store/hooks';
import { loadProducts } from '../store/productsSlice';
import { CartSummary } from './CartSummary';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const request = dispatch(loadProducts());
    return () => {
      request.abort();
    };
  }, [dispatch]);

  return (
    <>
      <header className="app-header">
        <nav aria-label="Main">
          <NavLink to="/" end>
            Catalog
          </NavLink>
          <NavLink to="/cart">Cart</NavLink>
        </nav>
        <CartSummary />
        <ThemeToggle />
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}
